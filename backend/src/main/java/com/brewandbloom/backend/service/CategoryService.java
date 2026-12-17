package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.CategoryRequest;
import com.brewandbloom.backend.dto.response.CategoryResponse;

import java.util.List;
import java.util.UUID;

public interface CategoryService {

    CategoryResponse createCategory(
            CategoryRequest request
    );

    CategoryResponse updateCategory(
            UUID categoryId,
            CategoryRequest request
    );

    CategoryResponse getCategoryById(
            UUID categoryId
    );

    CategoryResponse getActiveCategoryBySlug(
            String slug
    );

    List<CategoryResponse> getAllCategories();

    List<CategoryResponse> getActiveCategories();

    List<CategoryResponse> getInactiveCategories();

    CategoryResponse activateCategory(
            UUID categoryId
    );

    CategoryResponse deactivateCategory(
            UUID categoryId
    );
}