
package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.response.ImageUploadResponse;
import com.brewandbloom.backend.enums.ImageType;
import org.springframework.web.multipart.MultipartFile;

public interface ImageUploadService {

    ImageUploadResponse uploadImage(
            MultipartFile file,
            ImageType imageType
    );
}
