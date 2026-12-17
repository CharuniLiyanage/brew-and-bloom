package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ProductDetailResponse {

    private ProductResponse product;

    @Builder.Default
    private List<ProductSizeResponse> sizes = List.of();

    @Builder.Default
    private List<ProductCustomizationGroupResponse>
            customizationGroups = List.of();
}