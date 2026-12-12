package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.ProductSizeRequest;
import com.brewandbloom.backend.dto.response.ProductSizeResponse;

import java.util.List;
import java.util.UUID;

public interface ProductSizeService {

    ProductSizeResponse createSize(
            UUID productId,
            ProductSizeRequest request
    );

    ProductSizeResponse updateSize(
            UUID productId,
            UUID sizeId,
            ProductSizeRequest request
    );

    ProductSizeResponse getSizeById(
            UUID productId,
            UUID sizeId
    );

    List<ProductSizeResponse> getAllSizes(
            UUID productId
    );

    List<ProductSizeResponse> getAvailableSizes(
            UUID productId
    );

    ProductSizeResponse setDefaultSize(
            UUID productId,
            UUID sizeId
    );

    ProductSizeResponse updateAvailability(
            UUID productId,
            UUID sizeId,
            boolean available
    );
}