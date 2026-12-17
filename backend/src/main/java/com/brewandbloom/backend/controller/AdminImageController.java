
package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.ImageUploadResponse;
import com.brewandbloom.backend.enums.ImageType;
import com.brewandbloom.backend.service.ImageUploadService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/images")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminImageController {

    private final ImageUploadService imageUploadService;

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ImageUploadResponse> uploadImage(

            @RequestParam("file")
            MultipartFile file,

            @RequestParam("type")
            ImageType imageType
    ) {
        ImageUploadResponse response =
                imageUploadService.uploadImage(
                        file,
                        imageType
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}
