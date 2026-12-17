package com.brewandbloom.backend.util;

import com.brewandbloom.backend.dto.response.*;
import com.brewandbloom.backend.entity.*;

import java.util.List;

public final class MenuMapper {

    private MenuMapper() {
    }

    public static ProductSizeResponse toSizeResponse(
            ProductSize size
    ) {
        return ProductSizeResponse.builder()
                .id(size.getId())
                .productId(size.getProduct().getId())
                .name(size.getName())
                .volumeMl(size.getVolumeMl())
                .price(size.getPrice())
                .defaultSize(size.isDefaultSize())
                .available(size.isAvailable())
                .displayOrder(size.getDisplayOrder())
                .build();
    }

    public static CustomizationOptionResponse toOptionResponse(
            CustomizationOption option
    ) {
        return CustomizationOptionResponse.builder()
                .id(option.getId())
                .customizationGroupId(
                        option.getCustomizationGroup().getId()
                )
                .name(option.getName())
                .description(option.getDescription())
                .additionalPrice(option.getAdditionalPrice())
                .imageUrl(option.getImageUrl())
                .defaultOption(option.isDefaultOption())
                .available(option.isAvailable())
                .active(option.isActive())
                .displayOrder(option.getDisplayOrder())
                .createdAt(option.getCreatedAt())
                .updatedAt(option.getUpdatedAt())
                .build();
    }

    public static CustomizationGroupResponse toGroupResponse(
            CustomizationGroup group,
            List<CustomizationOption> options
    ) {
        return CustomizationGroupResponse.builder()
                .id(group.getId())
                .name(group.getName())
                .slug(group.getSlug())
                .description(group.getDescription())
                .minSelections(group.getMinSelections())
                .maxSelections(group.getMaxSelections())
                .displayOrder(group.getDisplayOrder())
                .active(group.isActive())
                .options(
                        options.stream()
                                .map(MenuMapper::toOptionResponse)
                                .toList()
                )
                .createdAt(group.getCreatedAt())
                .updatedAt(group.getUpdatedAt())
                .build();
    }

    public static ProductCustomizationGroupResponse
    toAssignmentResponse(
            ProductCustomizationGroup assignment,
            List<CustomizationOption> options
    ) {
        return ProductCustomizationGroupResponse.builder()
                .id(assignment.getId())
                .productId(assignment.getProduct().getId())
                .customizationGroupId(
                        assignment.getCustomizationGroup().getId()
                )
                .displayOrder(assignment.getDisplayOrder())
                .active(assignment.isActive())
                .customizationGroup(
                        toGroupResponse(
                                assignment.getCustomizationGroup(),
                                options
                        )
                )
                .build();
    }
}