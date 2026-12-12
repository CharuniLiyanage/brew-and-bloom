package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.ProductSizeRequest;
import com.brewandbloom.backend.dto.response.ProductSizeResponse;
import com.brewandbloom.backend.entity.Product;
import com.brewandbloom.backend.entity.ProductSize;
import com.brewandbloom.backend.exception.DuplicateResourceException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.ProductRepository;
import com.brewandbloom.backend.repository.ProductSizeRepository;
import com.brewandbloom.backend.service.ProductSizeService;
import com.brewandbloom.backend.util.MenuMapper;
import com.brewandbloom.backend.util.MenuWriteLock;
import com.brewandbloom.backend.util.ValidationUtil;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductSizeServiceImpl
        implements ProductSizeService {

    private final ProductRepository productRepository;
    private final ProductSizeRepository productSizeRepository;
    private final MenuWriteLock menuWriteLock;

    // CREATE SIZE

    @Override
    @Transactional
    public ProductSizeResponse createSize(
            UUID productId,
            ProductSizeRequest request
    ) {
        Product product = menuWriteLock.lockProduct(productId);

        String name = validateName(request.getName());

        if (productSizeRepository
                .existsByProduct_IdAndNameIgnoreCase(
                        productId, name
                )) {
            throw new DuplicateResourceException(
                    "A size with this name already exists"
            );
        }

        ProductSize size = new ProductSize();

        size.setProduct(product);
        size.setName(name);

        applySizeData(size, request);

        if (size.isDefaultSize()) {
            clearExistingDefault(productId, null);
        }

        ProductSize saved =
                productSizeRepository.saveAndFlush(size);

        return MenuMapper.toSizeResponse(saved);
    }

    // UPDATE SIZE

    @Override
    @Transactional
    public ProductSizeResponse updateSize(
            UUID productId,
            UUID sizeId,
            ProductSizeRequest request
    ) {
        menuWriteLock.lockProduct(productId);

        ProductSize size = findSize(productId, sizeId);

        String name = validateName(request.getName());

        if (productSizeRepository
                .existsByProduct_IdAndNameIgnoreCaseAndIdNot(
                        productId, name, sizeId
                )) {
            throw new DuplicateResourceException(
                    "Another size with this name already exists"
            );
        }

        // Clear the previous default before assigning a new one.
        if (Boolean.TRUE.equals(request.getDefaultSize())) {
            clearExistingDefault(productId, sizeId);
        }

        size.setName(name);

        applySizeData(size, request);

        return MenuMapper.toSizeResponse(
                productSizeRepository.saveAndFlush(size)
        );
    }

    // GET SIZE BY ID

    @Override
    public ProductSizeResponse getSizeById(
            UUID productId,
            UUID sizeId
    ) {
        return MenuMapper.toSizeResponse(
                findSize(productId, sizeId)
        );
    }

    // GET ALL SIZES

    @Override
    public List<ProductSizeResponse> getAllSizes(
            UUID productId
    ) {
        validateProductExists(productId);

        return productSizeRepository
                .findByProduct_IdOrderByDisplayOrderAscNameAsc(
                        productId
                )
                .stream()
                .map(MenuMapper::toSizeResponse)
                .toList();
    }

    // GET AVAILABLE SIZES

    @Override
    public List<ProductSizeResponse> getAvailableSizes(
            UUID productId
    ) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found"
                        )
                );

        if (!product.isActive()
                || !product.getCategory().isActive()) {
            throw new ResourceNotFoundException(
                    "Product not found"
            );
        }

        if (!product.isAvailable()) {
            return List.of();
        }

        return productSizeRepository
                .findByProduct_IdAndAvailableTrueOrderByDisplayOrderAscNameAsc(
                        productId
                )
                .stream()
                .map(MenuMapper::toSizeResponse)
                .toList();
    }

    // SET DEFAULT SIZE

    @Override
    @Transactional
    public ProductSizeResponse setDefaultSize(
            UUID productId,
            UUID sizeId
    ) {
        menuWriteLock.lockProduct(productId);

        ProductSize size = findSize(productId, sizeId);

        if (!size.isAvailable()) {
            throw new IllegalArgumentException(
                    "An unavailable size cannot be the default"
            );
        }

        clearExistingDefault(productId, sizeId);

        size.setDefaultSize(true);

        return MenuMapper.toSizeResponse(
                productSizeRepository.saveAndFlush(size)
        );
    }

    // UPDATE AVAILABILITY

    @Override
    @Transactional
    public ProductSizeResponse updateAvailability(
            UUID productId,
            UUID sizeId,
            boolean available
    ) {
        menuWriteLock.lockProduct(productId);

        ProductSize size = findSize(productId, sizeId);

        size.setAvailable(available);

        if (!available) {
            size.setDefaultSize(false);
        }

        return MenuMapper.toSizeResponse(
                productSizeRepository.saveAndFlush(size)
        );
    }

    // PRIVATE HELPERS

    private ProductSize findSize(
            UUID productId,
            UUID sizeId
    ) {
        return productSizeRepository
                .findByIdAndProduct_Id(sizeId, productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product size not found"
                        )
                );
    }

    private void validateProductExists(UUID productId) {

        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException(
                    "Product not found"
            );
        }
    }

    private String validateName(String value) {

        String name = ValidationUtil.requiredText(
                value, "Size name"
        );

        if (name.length() > 50) {
            throw new IllegalArgumentException(
                    "Size name cannot exceed 50 characters"
            );
        }

        return name;
    }

    private void clearExistingDefault(
            UUID productId,
            UUID excludedSizeId
    ) {
        productSizeRepository
                .findByProduct_IdAndDefaultSizeTrue(productId)
                .ifPresent(existing -> {

                    if (!existing.getId().equals(excludedSizeId)) {
                        existing.setDefaultSize(false);

                        productSizeRepository.saveAndFlush(
                                existing
                        );
                    }
                });
    }

    private void applySizeData(
            ProductSize size,
            ProductSizeRequest request
    ) {
        if (request.getVolumeMl() != null
                && request.getVolumeMl() <= 0) {
            throw new IllegalArgumentException(
                    "Volume must be positive"
            );
        }

        if (request.getAvailable() == null
                || request.getDefaultSize() == null) {
            throw new IllegalArgumentException(
                    "Size status is required"
            );
        }

        if (request.getDefaultSize()
                && !request.getAvailable()) {
            throw new IllegalArgumentException(
                    "An unavailable size cannot be the default"
            );
        }

        size.setVolumeMl(request.getVolumeMl());

        size.setPrice(
                ValidationUtil.validatePrice(
                        request.getPrice(), "Size price"
                )
        );

        size.setDisplayOrder(
                ValidationUtil.validateDisplayOrder(
                        request.getDisplayOrder()
                )
        );

        size.setAvailable(request.getAvailable());
        size.setDefaultSize(request.getDefaultSize());
    }
}