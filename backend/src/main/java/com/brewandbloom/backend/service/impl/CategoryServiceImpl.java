package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.CategoryRequest;
import com.brewandbloom.backend.dto.response.CategoryResponse;
import com.brewandbloom.backend.entity.Category;
import com.brewandbloom.backend.exception.DuplicateResourceException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.CategoryRepository;
import com.brewandbloom.backend.service.CategoryService;
import com.brewandbloom.backend.util.SlugUtil;
import com.brewandbloom.backend.util.ValidationUtil;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    // ==========================================
    // CREATE CATEGORY
    // ==========================================

    @Override
    @Transactional
    public CategoryResponse createCategory(
            CategoryRequest request
    ) {

        String name = ValidationUtil.requiredText(
                request.getName(),
                "Category name"
        );

        validateNameLength(name);

        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException(
                    "A category with this name already exists"
            );
        }

        String slug = SlugUtil.generateSlug(name);

        validateSlugLength(slug);

        if (categoryRepository.existsBySlug(slug)) {
            throw new DuplicateResourceException(
                    "A category with this slug already exists"
            );
        }

        Category category = new Category();

        category.setName(name);
        category.setSlug(slug);

        applyCategoryData(category, request);

        Category savedCategory =
                categoryRepository.saveAndFlush(category);

        return mapToResponse(savedCategory);
    }

    // ==========================================
    // UPDATE CATEGORY
    // ==========================================

    @Override
    @Transactional
    public CategoryResponse updateCategory(
            UUID categoryId,
            CategoryRequest request
    ) {

        Category category = findCategoryById(categoryId);

        String name = ValidationUtil.requiredText(
                request.getName(),
                "Category name"
        );

        validateNameLength(name);

        if (categoryRepository
                .existsByNameIgnoreCaseAndIdNot(
                        name,
                        categoryId
                )) {

            throw new DuplicateResourceException(
                    "Another category with this name already exists"
            );
        }

        // Preserve the existing slug to keep URLs stable.

        category.setName(name);

        applyCategoryData(category, request);

        Category updatedCategory =
                categoryRepository.saveAndFlush(category);

        return mapToResponse(updatedCategory);
    }

    // ==========================================
    // GET CATEGORY BY ID
    // ==========================================

    @Override
    public CategoryResponse getCategoryById(
            UUID categoryId
    ) {

        Category category = findCategoryById(categoryId);

        return mapToResponse(category);
    }

    // ==========================================
    // GET ACTIVE CATEGORY BY SLUG
    // ==========================================

    @Override
    public CategoryResponse getActiveCategoryBySlug(
            String slug
    ) {

        Category category = categoryRepository
                .findBySlugAndActiveTrue(slug)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found"
                        )
                );

        return mapToResponse(category);
    }

    // ==========================================
    // GET ALL CATEGORIES
    // ==========================================

    @Override
    public List<CategoryResponse> getAllCategories() {

        return categoryRepository
                .findAllByOrderByDisplayOrderAscNameAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ==========================================
    // GET ACTIVE CATEGORIES
    // ==========================================

    @Override
    public List<CategoryResponse> getActiveCategories() {

        return categoryRepository
                .findByActiveTrueOrderByDisplayOrderAscNameAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ==========================================
    // GET INACTIVE CATEGORIES
    // ==========================================

    @Override
    public List<CategoryResponse> getInactiveCategories() {

        return categoryRepository
                .findByActiveFalseOrderByDisplayOrderAscNameAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ==========================================
    // ACTIVATE CATEGORY
    // ==========================================

    @Override
    @Transactional
    public CategoryResponse activateCategory(
            UUID categoryId
    ) {

        Category category = findCategoryById(categoryId);

        category.setActive(true);

        Category updatedCategory =
                categoryRepository.saveAndFlush(category);

        return mapToResponse(updatedCategory);
    }

    // ==========================================
    // DEACTIVATE CATEGORY
    // ==========================================

    @Override
    @Transactional
    public CategoryResponse deactivateCategory(
            UUID categoryId
    ) {

        Category category = findCategoryById(categoryId);

        category.setActive(false);

        Category updatedCategory =
                categoryRepository.saveAndFlush(category);

        return mapToResponse(updatedCategory);
    }

    // ==========================================
    // PRIVATE HELPER METHODS
    // ==========================================

    private Category findCategoryById(UUID categoryId) {

        return categoryRepository
                .findById(categoryId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found with ID: "
                                        + categoryId
                        )
                );
    }

    private void validateNameLength(String name) {

        if (name.length() > 100) {
            throw new IllegalArgumentException(
                    "Category name cannot exceed 100 characters"
            );
        }
    }

    private void validateSlugLength(String slug) {

        if (slug.length() > 120) {
            throw new IllegalArgumentException(
                    "Generated category slug is too long"
            );
        }
    }

    private void applyCategoryData(
            Category category,
            CategoryRequest request
    ) {

        category.setDescription(
                ValidationUtil.optionalText(
                        request.getDescription()
                )
        );

        category.setImageUrl(
                ValidationUtil.validateImageUrl(
                        request.getImageUrl()
                )
        );

        category.setDisplayOrder(
                ValidationUtil.validateDisplayOrder(
                        request.getDisplayOrder()
                )
        );

        if (request.getActive() == null) {
            throw new IllegalArgumentException(
                    "Category active status is required"
            );
        }

        category.setActive(request.getActive());
    }

    // ==========================================
    // ENTITY TO DTO MAPPING
    // ==========================================

    private CategoryResponse mapToResponse(
            Category category
    ) {

        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .slug(category.getSlug())
                .description(category.getDescription())
                .imageUrl(category.getImageUrl())
                .displayOrder(category.getDisplayOrder())
                .active(category.isActive())
                .createdAt(category.getCreatedAt())
                .updatedAt(category.getUpdatedAt())
                .build();
    }
}