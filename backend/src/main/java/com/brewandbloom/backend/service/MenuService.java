package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.response.CategoryResponse;
import com.brewandbloom.backend.dto.response.ProductResponse;
import com.brewandbloom.backend.dto.response.ProductDetailResponse;

import java.util.List;

public interface MenuService {

    List<CategoryResponse> getCategories();

    CategoryResponse getCategoryBySlug(
            String categorySlug
    );

    List<ProductResponse> getProducts(
            String categorySlug,
            String keyword,
            Boolean availableOnly
    );

    List<ProductResponse> getFeaturedProducts();

    List<ProductResponse> getCustomizableProducts();

    ProductDetailResponse getProductDetails(
            String productSlug
    );
}