package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.PriceCalculationRequest;
import com.brewandbloom.backend.dto.response.PriceCalculationResponse;
import com.brewandbloom.backend.dto.response.SelectedCustomizationResponse;

import com.brewandbloom.backend.entity.CustomizationGroup;
import com.brewandbloom.backend.entity.CustomizationOption;
import com.brewandbloom.backend.entity.Product;
import com.brewandbloom.backend.entity.ProductCustomizationGroup;
import com.brewandbloom.backend.entity.ProductSize;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.CustomizationOptionRepository;
import com.brewandbloom.backend.repository.ProductCustomizationGroupRepository;
import com.brewandbloom.backend.repository.ProductRepository;
import com.brewandbloom.backend.repository.ProductSizeRepository;

import com.brewandbloom.backend.service.PriceCalculationService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PriceCalculationServiceImpl
        implements PriceCalculationService {

    private static final int MAX_QUANTITY = 20;
    private static final int MAX_OPTIONS = 50;
    private static final String CURRENCY = "LKR";

    private final ProductRepository productRepository;

    private final ProductSizeRepository productSizeRepository;

    private final ProductCustomizationGroupRepository
            productCustomizationGroupRepository;

    private final CustomizationOptionRepository
            customizationOptionRepository;

    // ==========================================
    // CALCULATE PRICE
    // ==========================================

    @Override
    @Transactional(
            readOnly = true,
            noRollbackFor = {
                    BusinessRuleException.class,
                    ResourceNotFoundException.class
            }
    )
    public PriceCalculationResponse calculatePrice(
            PriceCalculationRequest request
    ) {

        validateRequest(request);

        Product product = productRepository
                .findById(request.getProductId())
                .filter(item ->
                        item.isActive()
                                && item.getCategory().isActive()
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found"
                        )
                );

        if (!product.isAvailable()) {
            throw new BusinessRuleException(
                    "This product is currently unavailable"
            );
        }

        ProductSize selectedSize = validateSize(
                product,
                request.getProductSizeId()
        );

        BigDecimal basePrice = normalizePrice(
                selectedSize != null
                        ? selectedSize.getPrice()
                        : product.getBasePrice()
        );

        List<SelectedCustomizationResponse>
                selectedCustomizations =
                validateCustomizations(
                        product.getId(),
                        request.getCustomizationOptionIds()
                );

        BigDecimal customizationTotal =
                selectedCustomizations.stream()
                        .map(
                                SelectedCustomizationResponse
                                        ::getAdditionalPrice
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        customizationTotal =
                normalizePrice(customizationTotal);

        BigDecimal unitPrice = normalizePrice(
                basePrice.add(customizationTotal)
        );

        BigDecimal totalPrice = normalizePrice(
                unitPrice.multiply(
                        BigDecimal.valueOf(
                                request.getQuantity()
                        )
                )
        );

        return PriceCalculationResponse.builder()

                .productId(product.getId())

                .productName(product.getName())

                .productImageUrl(product.getImageUrl())

                .productSizeId(
                        selectedSize != null
                                ? selectedSize.getId()
                                : null
                )

                .sizeName(
                        selectedSize != null
                                ? selectedSize.getName()
                                : null
                )

                .basePrice(basePrice)

                .customizationTotal(customizationTotal)

                .unitPrice(unitPrice)

                .quantity(request.getQuantity())

                .totalPrice(totalPrice)

                .currency(CURRENCY)

                .selectedCustomizations(
                        List.copyOf(selectedCustomizations)
                )

                .build();
    }

    // ==========================================
    // REQUEST VALIDATION
    // ==========================================

    private void validateRequest(
            PriceCalculationRequest request
    ) {

        if (request == null) {
            throw new BusinessRuleException(
                    "Price calculation request is required"
            );
        }

        if (request.getProductId() == null) {
            throw new BusinessRuleException(
                    "Product ID is required"
            );
        }

        Integer quantity = request.getQuantity();

        if (quantity == null
                || quantity < 1
                || quantity > MAX_QUANTITY) {

            throw new BusinessRuleException(
                    "Quantity must be between 1 and "
                            + MAX_QUANTITY
            );
        }

        List<UUID> optionIds =
                request.getCustomizationOptionIds();

        if (optionIds == null) {
            throw new BusinessRuleException(
                    "Customization option list is required"
            );
        }

        if (optionIds.size() > MAX_OPTIONS) {
            throw new BusinessRuleException(
                    "Too many customization options"
            );
        }

        Set<UUID> uniqueOptionIds = new HashSet<>();

        for (UUID optionId : optionIds) {

            if (optionId == null) {
                throw new BusinessRuleException(
                        "Customization option ID cannot be null"
                );
            }

            if (!uniqueOptionIds.add(optionId)) {
                throw new BusinessRuleException(
                        "Duplicate customization options "
                                + "are not allowed"
                );
            }
        }
    }

    // ==========================================
    // PRODUCT SIZE VALIDATION
    // ==========================================

    private ProductSize validateSize(
            Product product,
            UUID productSizeId
    ) {

        long totalSizes =
                productSizeRepository.countByProduct_Id(
                        product.getId()
                );

        if (totalSizes == 0) {

            if (productSizeId != null) {
                throw new BusinessRuleException(
                        "This product does not support "
                                + "size selection"
                );
            }

            return null;
        }

        if (productSizeId == null) {
            throw new BusinessRuleException(
                    "Please select a product size"
            );
        }

        return productSizeRepository
                .findByIdAndProduct_IdAndAvailableTrue(
                        productSizeId,
                        product.getId()
                )
                .orElseThrow(() ->
                        new BusinessRuleException(
                                "Selected product size is invalid "
                                        + "or unavailable"
                        )
                );
    }

    // ==========================================
    // CUSTOMIZATION VALIDATION
    // ==========================================

    private List<SelectedCustomizationResponse>
    validateCustomizations(
            UUID productId,
            List<UUID> requestedOptionIds
    ) {

        List<ProductCustomizationGroup> assignments =
                productCustomizationGroupRepository
                        .findByProduct_IdAndActiveTrueAndCustomizationGroup_ActiveTrueOrderByDisplayOrderAscCustomizationGroup_NameAsc(
                                productId
                        );

        Set<UUID> requestedIds =
                new HashSet<>(requestedOptionIds);

        Set<UUID> validatedIds =
                new HashSet<>();

        List<SelectedCustomizationResponse> result =
                new ArrayList<>();

        for (ProductCustomizationGroup assignment
                : assignments) {

            CustomizationGroup group =
                    assignment.getCustomizationGroup();

            List<CustomizationOption> availableOptions =
                    customizationOptionRepository
                            .findByCustomizationGroup_IdAndActiveTrueAndAvailableTrueOrderByDisplayOrderAscNameAsc(
                                    group.getId()
                            );

            List<CustomizationOption> selectedOptions =
                    availableOptions.stream()
                            .filter(option ->
                                    requestedIds.contains(
                                            option.getId()
                                    )
                            )
                            .toList();

            int selectionCount = selectedOptions.size();

            if (selectionCount < group.getMinSelections()) {

                throw new BusinessRuleException(
                        "Please select at least "
                                + group.getMinSelections()
                                + " option(s) for "
                                + group.getName()
                );
            }

            if (selectionCount > group.getMaxSelections()) {

                throw new BusinessRuleException(
                        "You can select a maximum of "
                                + group.getMaxSelections()
                                + " option(s) for "
                                + group.getName()
                );
            }

            for (CustomizationOption option
                    : selectedOptions) {

                validatedIds.add(option.getId());

                result.add(
                        SelectedCustomizationResponse.builder()

                                .groupId(group.getId())

                                .groupName(group.getName())

                                .optionId(option.getId())

                                .optionName(option.getName())

                                .imageUrl(option.getImageUrl())

                                .additionalPrice(
                                        normalizePrice(
                                                option.getAdditionalPrice()
                                        )
                                )

                                .build()
                );
            }
        }

        if (!validatedIds.equals(requestedIds)) {

            throw new BusinessRuleException(
                    "One or more customization options "
                            + "are invalid, unavailable, "
                            + "or not assigned to this product"
            );
        }

        return result;
    }

    // ==========================================
    // MONEY NORMALIZATION
    // ==========================================

    private BigDecimal normalizePrice(
            BigDecimal price
    ) {

        if (price == null || price.signum() < 0) {

            throw new IllegalStateException(
                    "Invalid price configuration"
            );
        }

        return price.setScale(
                2,
                RoundingMode.UNNECESSARY
        );
    }
}