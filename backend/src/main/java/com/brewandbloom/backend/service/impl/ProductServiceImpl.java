package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.ProductRequest;
import com.brewandbloom.backend.dto.response.ProductResponse;
import com.brewandbloom.backend.entity.Category;
import com.brewandbloom.backend.entity.Product;
import com.brewandbloom.backend.exception.DuplicateResourceException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.CategoryRepository;
import com.brewandbloom.backend.repository.ProductRepository;
import com.brewandbloom.backend.repository.ProductSizeRepository;
import com.brewandbloom.backend.repository.ProductCustomizationGroupRepository;
import com.brewandbloom.backend.service.ProductService;
import com.brewandbloom.backend.util.SlugUtil;
import com.brewandbloom.backend.util.ValidationUtil;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;

    private final CategoryRepository categoryRepository;

    private final ProductSizeRepository productSizeRepository;

    private final ProductCustomizationGroupRepository
            productCustomizationGroupRepository;

    // ==========================================
    // CREATE PRODUCT
    // ==========================================

    @Override
    @Transactional
    public ProductResponse createProduct(
            ProductRequest request
    ) {

        Category category = findCategoryById(
                request.getCategoryId()
        );

        String name = validateProductName(
                request.getName()
        );

        if (productRepository
                .existsByCategory_IdAndNameIgnoreCase(
                        category.getId(),
                        name
                )) {

            throw new DuplicateResourceException(
                    "A product with this name already exists "
                            + "in the selected category"
            );
        }

        String slug = SlugUtil.generateSlug(name);

        if (slug.length() > 170) {
            throw new IllegalArgumentException(
                    "Generated product slug is too long"
            );
        }

        if (productRepository.existsBySlug(slug)) {
            throw new DuplicateResourceException(
                    "A product with this slug already exists"
            );
        }

        Product product = new Product();

        product.setCategory(category);
        product.setName(name);
        product.setSlug(slug);

        applyProductData(product, request);

        Product savedProduct =
                productRepository.saveAndFlush(product);

        return mapToResponse(savedProduct);
    }

    // ==========================================
    // UPDATE PRODUCT
    // ==========================================

    @Override
    @Transactional
    public ProductResponse updateProduct(
            UUID productId,
            ProductRequest request
    ) {

        Product product = findProductById(productId);

        Category category = findCategoryById(
                request.getCategoryId()
        );

        String name = validateProductName(
                request.getName()
        );

        if (productRepository
                .existsByCategory_IdAndNameIgnoreCaseAndIdNot(
                        category.getId(),
                        name,
                        productId
                )) {

            throw new DuplicateResourceException(
                    "Another product with this name already "
                            + "exists in the selected category"
            );
        }

        product.setCategory(category);
        product.setName(name);

        // Preserve the existing slug to keep URLs stable.

        applyProductData(product, request);

        Product updatedProduct =
                productRepository.saveAndFlush(product);

        return mapToResponse(updatedProduct);
    }

    // ==========================================
    // GET PRODUCT BY ID
    // ==========================================

    @Override
    public ProductResponse getProductById(
            UUID productId
    ) {

        return mapToResponse(
                findProductById(productId)
        );
    }

    // ==========================================
    // GET ACTIVE PRODUCT BY SLUG
    // ==========================================

    @Override
    public ProductResponse getActiveProductBySlug(
            String slug
    ) {

        Product product = productRepository
                .findBySlugAndActiveTrueAndCategory_ActiveTrue(
                        slug
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found"
                        )
                );

        return mapToResponse(product);
    }

    // ==========================================
    // GET ALL PRODUCTS
    // ==========================================

    @Override
    public List<ProductResponse> getAllProducts() {

        return mapProducts(
                productRepository
                        .findAllByOrderByNameAsc()
        );
    }

    // ==========================================
    // GET PRODUCTS BY CATEGORY ID
    // ==========================================

    @Override
    public List<ProductResponse> getProductsByCategory(
            UUID categoryId
    ) {

        findCategoryById(categoryId);

        return mapProducts(
                productRepository
                        .findByCategory_IdOrderByNameAsc(
                                categoryId
                        )
        );
    }

    // ==========================================
    // GET ACTIVE PRODUCTS
    // ==========================================

    @Override
    public List<ProductResponse> getActiveProducts() {

        return mapProducts(
                productRepository
                        .findByActiveTrueAndCategory_ActiveTrueOrderByNameAsc()
        );
    }

    // ==========================================
    // GET ACTIVE PRODUCTS BY CATEGORY SLUG
    // ==========================================

    @Override
    public List<ProductResponse> getActiveProductsByCategory(
            String categorySlug
    ) {

        categoryRepository
                .findBySlugAndActiveTrue(categorySlug)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found"
                        )
                );

        return mapProducts(
                productRepository
                        .findByCategory_SlugAndActiveTrueAndCategory_ActiveTrueOrderByNameAsc(
                                categorySlug
                        )
        );
    }

    // ==========================================
    // GET AVAILABLE PRODUCTS
    // ==========================================

    @Override
    public List<ProductResponse> getAvailableProducts() {

        return mapProducts(
                productRepository
                        .findByActiveTrueAndAvailableTrueAndCategory_ActiveTrueOrderByNameAsc()
        );
    }

    // ==========================================
    // GET FEATURED PRODUCTS
    // ==========================================

    @Override
    public List<ProductResponse> getFeaturedProducts() {

        return mapProducts(
                productRepository
                        .findByFeaturedTrueAndActiveTrueAndAvailableTrueAndCategory_ActiveTrueOrderByNameAsc()
        );
    }

    // ==========================================
    // SEARCH ACTIVE PRODUCTS
    // ==========================================

    @Override
    public List<ProductResponse> searchActiveProducts(
            String keyword
    ) {

        String searchTerm =
                ValidationUtil.optionalText(keyword);

        if (searchTerm == null) {
            return getActiveProducts();
        }

        if (searchTerm.length() > 150) {
            throw new IllegalArgumentException(
                    "Search keyword is too long"
            );
        }

        return mapProducts(
                productRepository
                        .findByActiveTrueAndCategory_ActiveTrueAndNameContainingIgnoreCaseOrderByNameAsc(
                                searchTerm
                        )
        );
    }

    // ==========================================
    // ACTIVATE PRODUCT
    // ==========================================

    @Override
    @Transactional
    public ProductResponse activateProduct(
            UUID productId
    ) {

        Product product = findProductById(productId);

        product.setActive(true);

        return mapToResponse(
                productRepository.saveAndFlush(product)
        );
    }

    // ==========================================
    // DEACTIVATE PRODUCT
    // ==========================================

    @Override
    @Transactional
    public ProductResponse deactivateProduct(
            UUID productId
    ) {

        Product product = findProductById(productId);

        product.setActive(false);

        return mapToResponse(
                productRepository.saveAndFlush(product)
        );
    }

    // ==========================================
    // UPDATE AVAILABILITY
    // ==========================================

    @Override
    @Transactional
    public ProductResponse updateAvailability(
            UUID productId,
            boolean available
    ) {

        Product product = findProductById(productId);

        product.setAvailable(available);

        return mapToResponse(
                productRepository.saveAndFlush(product)
        );
    }

    // ==========================================
    // UPDATE FEATURED STATUS
    // ==========================================

    @Override
    @Transactional
    public ProductResponse updateFeaturedStatus(
            UUID productId,
            boolean featured
    ) {

        Product product = findProductById(productId);

        product.setFeatured(featured);

        return mapToResponse(
                productRepository.saveAndFlush(product)
        );
    }

    // ==========================================
    // PRIVATE HELPER METHODS
    // ==========================================

    private Product findProductById(UUID productId) {

        return productRepository
                .findById(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found with ID: "
                                        + productId
                        )
                );
    }

    private Category findCategoryById(UUID categoryId) {

        if (categoryId == null) {
            throw new IllegalArgumentException(
                    "Category is required"
            );
        }

        return categoryRepository
                .findById(categoryId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found with ID: "
                                        + categoryId
                        )
                );
    }

    private String validateProductName(String value) {

        String name = ValidationUtil.requiredText(
                value,
                "Product name"
        );

        if (name.length() > 150) {
            throw new IllegalArgumentException(
                    "Product name cannot exceed 150 characters"
            );
        }

        return name;
    }

    private void applyProductData(
            Product product,
            ProductRequest request
    ) {

        product.setDescription(
                ValidationUtil.optionalText(
                        request.getDescription()
                )
        );

        product.setBasePrice(
                ValidationUtil.validatePrice(
                        request.getBasePrice(),
                        "Base price"
                )
        );

        product.setImageUrl(
                ValidationUtil.validateImageUrl(
                        request.getImageUrl()
                )
        );

        if (request.getActive() == null) {
            throw new IllegalArgumentException(
                    "Product active status is required"
            );
        }

        if (request.getAvailable() == null) {
            throw new IllegalArgumentException(
                    "Product availability is required"
            );
        }

        if (request.getFeatured() == null) {
            throw new IllegalArgumentException(
                    "Product featured status is required"
            );
        }

        product.setActive(request.getActive());
        product.setAvailable(request.getAvailable());
        product.setFeatured(request.getFeatured());
    }

    // ==========================================
    // ENTITY TO DTO MAPPING
    // ==========================================

    private List<ProductResponse> mapProducts(List<Product> products) {
        if (products.isEmpty()) {
            return List.of();
        }

        List<UUID> productIds = products.stream()
                .map(Product::getId)
                .toList();

        Set<UUID> idsWithSizes = new HashSet<>(
                productSizeRepository.findProductIdsWithSizes(productIds)
        );

        Set<UUID> idsWithActiveGroups = new HashSet<>(
                productCustomizationGroupRepository
                        .findProductIdsWithActiveGroups(productIds)
        );

        return products.stream()
                .map(product -> mapToResponse(
                        product,
                        idsWithSizes.contains(product.getId()),
                        idsWithActiveGroups.contains(product.getId())
                ))
                .toList();
    }

    private ProductResponse mapToResponse(
            Product product
    ) {

        boolean hasSizes =
                productSizeRepository
                        .countByProduct_Id(
                                product.getId()
                        ) > 0;

        boolean customizable =
                productCustomizationGroupRepository
                        .countByProduct_IdAndActiveTrueAndCustomizationGroup_ActiveTrue(
                                product.getId()
                        ) > 0;

        return mapToResponse(product, hasSizes, customizable);
    }

    private ProductResponse mapToResponse(
            Product product,
            boolean hasSizes,
            boolean customizable
    ) {
        return ProductResponse.builder()
                .id(product.getId())
                .categoryId(
                        product.getCategory().getId()
                )
                .categoryName(
                        product.getCategory().getName()
                )
                .categorySlug(
                        product.getCategory().getSlug()
                )
                .name(product.getName())
                .slug(product.getSlug())
                .description(product.getDescription())
                .basePrice(product.getBasePrice())
                .imageUrl(product.getImageUrl())
                .available(product.isAvailable())
                .featured(product.isFeatured())
                .active(product.isActive())
                .hasSizes(hasSizes)
                .customizable(customizable)
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
}
