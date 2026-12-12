package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.ProductRequest;
import com.brewandbloom.backend.dto.response.ProductResponse;

import java.util.List;
import java.util.UUID;

public interface ProductService {

    ProductResponse createProduct(
            ProductRequest request
    );

    ProductResponse updateProduct(
            UUID productId,
            ProductRequest request
    );

    ProductResponse getProductById(
            UUID productId
    );

    ProductResponse getActiveProductBySlug(
            String slug
    );

    List<ProductResponse> getAllProducts();

    List<ProductResponse> getProductsByCategory(
            UUID categoryId
    );

    List<ProductResponse> getActiveProducts();

    List<ProductResponse> getActiveProductsByCategory(
            String categorySlug
    );

    List<ProductResponse> getAvailableProducts();

    List<ProductResponse> getFeaturedProducts();

    List<ProductResponse> searchActiveProducts(
            String keyword
    );

    ProductResponse activateProduct(
            UUID productId
    );

    ProductResponse deactivateProduct(
            UUID productId
    );

    ProductResponse updateAvailability(
            UUID productId,
            boolean available
    );

    ProductResponse updateFeaturedStatus(
            UUID productId,
            boolean featured
    );
}