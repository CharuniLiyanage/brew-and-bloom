
package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ImageUploadResponse {

    private String message;
    private String imageUrl;
    private String publicId;
    private String format;
    private Long bytes;
    private Integer width;
    private Integer height;
}
