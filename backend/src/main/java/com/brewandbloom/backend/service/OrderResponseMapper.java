package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.response.*;
import com.brewandbloom.backend.entity.*;
import com.brewandbloom.backend.repository.OrderItemRepository;
import com.brewandbloom.backend.repository.OrderItemCustomizationRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Transactional(
        propagation = Propagation.MANDATORY,
        readOnly = true
)
public class OrderResponseMapper {

    private final OrderItemRepository orderItemRepository;

    private final OrderItemCustomizationRepository
            orderCustomizationRepository;

    public OrderResponse mapOrder(Order order) {

        List<OrderItemResponse> items =
                orderItemRepository
                        .findByOrder_IdOrderByCreatedAtAsc(
                                order.getId()
                        )
                        .stream()
                        .map(this::mapOrderItem)
                        .toList();

        long totalQuantity = items.stream()
                .mapToLong(OrderItemResponse::quantity)
                .sum();

        TableSession session = order.getTableSession();

        CafeTable table = session.getTable();

        return new OrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getRequestId(),
                session.getId(),
                table.getId(),
                table.getTableNumber(),
                order.getStatus(),
                items,
                items.size(),
                totalQuantity,
                order.getSubtotal(),
                order.getTotalAmount(),
                order.getCurrency(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                order.getConfirmedAt(),
                order.getPreparingAt(),
                order.getReadyAt(),
                order.getServedAt(),
                order.getCompletedAt(),
                order.getCancelledAt(),
                order.getCancellationReason()
        );
    }

    private OrderItemResponse mapOrderItem(
            OrderItem item
    ) {

        List<OrderCustomizationResponse> options =
                orderCustomizationRepository
                        .findByOrderItem_Id(item.getId())
                        .stream()
                        .map(this::mapCustomization)
                        .toList();

        UUID sizeId = item.getProductSize() == null
                ? null
                : item.getProductSize().getId();

        return new OrderItemResponse(
                item.getId(),
                item.getProduct().getId(),
                item.getProductName(),
                item.getProductImageUrl(),
                sizeId,
                item.getSizeName(),
                item.getBasePrice(),
                item.getCustomizationTotal(),
                item.getUnitPrice(),
                item.getQuantity(),
                item.getTotalPrice(),
                item.getSpecialInstructions(),
                options
        );
    }

    private OrderCustomizationResponse mapCustomization(
            OrderItemCustomization customization
    ) {

        return new OrderCustomizationResponse(
                customization.getId(),
                customization.getGroupId(),
                customization.getGroupName(),
                customization.getCustomizationOption().getId(),
                customization.getOptionName(),
                customization.getImageUrl(),
                customization.getAdditionalPrice()
        );
    }
}