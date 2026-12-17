package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Builder
public class ProductSizeResponse {

    private UUID id;

    private UUID productId;

    private String name;

    private Integer volumeMl;

    private BigDecimal price;

    private boolean defaultSize;

    private boolean available;

    private Integer displayOrder;
}