
package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.response.ImageUploadResponse;
import com.brewandbloom.backend.enums.ImageType;
import com.brewandbloom.backend.service.ImageUploadService;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;

@Service
public class ImageUploadServiceImpl
        implements ImageUploadService {

    private static final long MAX_FILE_SIZE =
            5L * 1024 * 1024;

    private static final int MAX_DIMENSION = 6000;

    private static final long MAX_PIXELS = 24_000_000L;

    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;

    private final RestClient restClient;

    public ImageUploadServiceImpl(
            @Value("${app.cloudinary.cloud-name}")
            String cloudName,

            @Value("${app.cloudinary.api-key}")
            String apiKey,

            @Value("${app.cloudinary.api-secret}")
            String apiSecret
    ) {
        if (cloudName == null ||
                !cloudName.matches("[A-Za-z0-9_-]+")) {

            throw new IllegalArgumentException(
                    "Invalid Cloudinary cloud name."
            );
        }

        if (apiKey == null || apiKey.isBlank() ||
                apiSecret == null || apiSecret.isBlank()) {

            throw new IllegalArgumentException(
                    "Cloudinary credentials are required."
            );
        }

        this.cloudName = cloudName;
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(10000);
        factory.setReadTimeout(30000);

        this.restClient = RestClient.builder()
                .requestFactory(factory)
                .build();
    }

    @Override
    public ImageUploadResponse uploadImage(
            MultipartFile file,
            ImageType imageType
    ) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please select an image."
            );
        }

        if (imageType == null) {
            throw new IllegalArgumentException(
                    "Image type is required."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "Image must not exceed 5 MB."
            );
        }

        byte[] imageBytes;

        try {
            imageBytes = file.getBytes();
        } catch (IOException exception) {
            throw new IllegalArgumentException(
                    "Unable to read the selected image."
            );
        }

        String format = validateImage(imageBytes);

        String publicId =
                imageType.getFolder() + "/" + UUID.randomUUID();

        String timestamp = String.valueOf(
                Instant.now().getEpochSecond()
        );

        String signaturePayload =
                "overwrite=false" +
                        "&public_id=" + publicId +
                        "&timestamp=" + timestamp +
                        apiSecret;

        String signature = generateSignature(
                signaturePayload
        );

        String filename =
                UUID.randomUUID() + "." + format;

        ByteArrayResource resource =
                new ByteArrayResource(imageBytes) {

                    @Override
                    public String getFilename() {
                        return filename;
                    }
                };

        MultiValueMap<String, Object> form =
                new LinkedMultiValueMap<>();

        form.add("file", resource);
        form.add("api_key", apiKey);
        form.add("timestamp", timestamp);
        form.add("public_id", publicId);
        form.add("overwrite", "false");
        form.add("signature", signature);

        String uploadUrl =
                "https://api.cloudinary.com/v1_1/" +
                        cloudName +
                        "/image/upload";

        CloudinaryResult result;

        try {
            result = restClient.post()
                    .uri(uploadUrl)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(form)
                    .retrieve()
                    .body(CloudinaryResult.class);

        } catch (RestClientException exception) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Image upload failed. Please try again."
            );
        }

        if (result == null ||
                result.secureUrl() == null ||
                !result.secureUrl().startsWith("https://")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Invalid image upload response."
            );
        }

        return ImageUploadResponse.builder()
                .message("Image uploaded successfully.")
                .imageUrl(result.secureUrl())
                .publicId(result.publicId())
                .format(result.format())
                .bytes(result.bytes())
                .width(result.width())
                .height(result.height())
                .build();
    }

    private String validateImage(byte[] imageBytes) {

        try (
                ByteArrayInputStream input =
                        new ByteArrayInputStream(imageBytes);

                ImageInputStream imageInput =
                        ImageIO.createImageInputStream(input)
        ) {
            if (imageInput == null) {
                throw new IllegalArgumentException(
                        "Invalid image file."
                );
            }

            Iterator<ImageReader> readers =
                    ImageIO.getImageReaders(imageInput);

            if (!readers.hasNext()) {
                throw new IllegalArgumentException(
                        "Only JPEG and PNG images are supported."
                );
            }

            ImageReader reader = readers.next();

            try {
                reader.setInput(imageInput, true, true);

                String format = reader.getFormatName()
                        .toLowerCase(Locale.ROOT);

                if (!format.equals("jpeg") &&
                        !format.equals("jpg") &&
                        !format.equals("png")) {

                    throw new IllegalArgumentException(
                            "Only JPEG and PNG images are supported."
                    );
                }

                int width = reader.getWidth(0);
                int height = reader.getHeight(0);

                if (width <= 0 ||
                        height <= 0 ||
                        width > MAX_DIMENSION ||
                        height > MAX_DIMENSION ||
                        (long) width * height > MAX_PIXELS) {

                    throw new IllegalArgumentException(
                            "Image dimensions are too large."
                    );
                }

                if (reader.read(0) == null) {
                    throw new IllegalArgumentException(
                            "Invalid or damaged image."
                    );
                }

                return format.equals("jpeg")
                        ? "jpg"
                        : format;

            } finally {
                reader.dispose();
            }

        } catch (IOException exception) {

            throw new IllegalArgumentException(
                    "Invalid or damaged image."
            );
        }
    }

    private String generateSignature(String payload) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-1");

            byte[] hash = digest.digest(
                    payload.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException exception) {

            throw new IllegalStateException(
                    "Unable to generate upload signature."
            );
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record CloudinaryResult(

            @JsonProperty("secure_url")
            String secureUrl,

            @JsonProperty("public_id")
            String publicId,

            String format,

            Long bytes,

            Integer width,

            Integer height
    ) {
    }
}
