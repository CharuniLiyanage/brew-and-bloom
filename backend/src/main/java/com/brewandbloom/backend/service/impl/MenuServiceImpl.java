package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.response.CategoryResponse;
import com.brewandbloom.backend.dto.response.ProductResponse;
import com.brewandbloom.backend.dto.response.ProductDetailResponse;
import com.brewandbloom.backend.dto.response.ProductSizeResponse;
import com.brewandbloom.backend.dto.response.ProductCustomizationGroupResponse;

import com.brewandbloom.backend.repository.ProductRepository;

import com.brewandbloom.backend.service.CategoryService;
import com.brewandbloom.backend.service.ProductService;
import com.brewandbloom.backend.service.ProductSizeService;
import com.brewandbloom.backend.service.ProductCustomizationService;
import com.brewandbloom.backend.service.MenuService;

import com.brewandbloom.backend.util.ValidationUtil;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MenuServiceImpl implements MenuService {

    private final CategoryService categoryService;

    private final ProductService productService;

    private final ProductRepository productRepository;

    private final ProductSizeService productSizeService;

    private final ProductCustomizationService
            productCustomizationService;

    // GET ACTIVE CATEGORIES

    @Override
    public List<CategoryResponse> getCategories() {

        return categoryService.getActiveCategories();
    }

    // GET CATEGORY BY SLUG

    @Override
    public CategoryResponse getCategoryBySlug(
            String categorySlug
    ) {
        String slug = ValidationUtil.requiredText(
                categorySlug, "Category slug"
        );

        return categoryService
                .getActiveCategoryBySlug(slug);
    }

    // GET MENU PRODUCTS WITH FILTERS

    @Override
    public List<ProductResponse> getProducts(
            String categorySlug,
            String keyword,
            Boolean availableOnly
    ) {
        String category =
                ValidationUtil.optionalText(categorySlug);

        String search =
                ValidationUtil.optionalText(keyword);

        if (search != null && search.length() > 150) {
            throw new IllegalArgumentException(
                    "Search keyword is too long"
            );
        }

        List<ProductResponse> products;

        if (category != null) {

            products = productService
                    .getActiveProductsByCategory(category);

        } else if (search != null) {

            products = productService
                    .searchActiveProducts(search);

        } else {

            products = productService.getActiveProducts();
        }

        final String normalizedSearch =
                search == null
                        ? null
                        : search.toLowerCase(Locale.ROOT);

        return products.stream()

                .filter(product ->
                        !Boolean.TRUE.equals(availableOnly)
                                || product.isAvailable()
                )

                .filter(product ->
                        normalizedSearch == null
                                || product.getName()
                                .toLowerCase(Locale.ROOT)
                                .contains(normalizedSearch)
                )

                .toList();
    }

    // GET FEATURED PRODUCTS

    @Override
    public List<ProductResponse> getFeaturedProducts() {

        return productService.getFeaturedProducts();
    }

    // GET CUSTOMIZABLE PRODUCTS

    @Override
    public List<ProductResponse> getCustomizableProducts() {

        List<ProductResponse> products = productService.getAvailableProducts()
                .stream()
                .filter(ProductResponse::isCustomizable)
                .toList();

        if (products.isEmpty()) {
            return List.of();
        }

        List<UUID> productIds = products.stream()
                .map(ProductResponse::getId)
                .toList();

        Set<UUID> usableIds = new HashSet<>(
                productRepository.findUsableCustomizableProductIds(productIds)
        );

        return products.stream()
                .filter(product -> usableIds.contains(product.getId()))
                .toList();
    }

    // GET COMPLETE PRODUCT DETAILS

    @Override
    public ProductDetailResponse getProductDetails(
            String productSlug
    ) {
        String slug = ValidationUtil.requiredText(
                productSlug, "Product slug"
        );

        ProductResponse product =
                productService.getActiveProductBySlug(slug);

        List<ProductSizeResponse> sizes =
                productSizeService.getAvailableSizes(
                        product.getId()
                );

        List<ProductCustomizationGroupResponse> groups =
                productCustomizationService
                        .getActiveAssignments(
                                product.getId()
                        );

        return ProductDetailResponse.builder()
                .product(product)
                .sizes(sizes)
                .customizationGroups(groups)
                .build();
    }
}
