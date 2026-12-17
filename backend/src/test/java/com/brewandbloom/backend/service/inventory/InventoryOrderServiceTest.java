package com.brewandbloom.backend.service.inventory;

import com.brewandbloom.backend.entity.*;
import com.brewandbloom.backend.enums.InventoryMovementType;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.repository.*;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class InventoryOrderServiceTest {
    private final OrderItemRepository items = mock(OrderItemRepository.class);
    private final OrderItemCustomizationRepository customizations = mock(OrderItemCustomizationRepository.class);
    private final ProductRecipeItemRepository productRecipes = mock(ProductRecipeItemRepository.class);
    private final ProductSizeRecipeItemRepository sizeRecipes = mock(ProductSizeRecipeItemRepository.class);
    private final CustomizationOptionRecipeItemRepository optionRecipes = mock(CustomizationOptionRecipeItemRepository.class);
    private final InventoryStockMovementRepository movements = mock(InventoryStockMovementRepository.class);
    private final InventoryLedger ledger = mock(InventoryLedger.class);
    private final InventoryOrderService service = new InventoryOrderService(items,customizations,productRecipes,sizeRecipes,
            optionRecipes,movements,ledger,mock(EntityManager.class));

    @Test void deductsAggregatePerOrderLineQuantity() {
        Order order = new Order(); order.setId(UUID.randomUUID()); order.setOrderNumber("TEST");
        Product p = new Product(); p.setId(UUID.randomUUID()); p.setInventoryTrackingEnabled(true);
        OrderItem line = new OrderItem(); line.setId(UUID.randomUUID()); line.setProduct(p); line.setQuantity(3);
        InventoryItem ingredient = new InventoryItem(); ingredient.setId(UUID.randomUUID());
        ProductRecipeItem recipe = new ProductRecipeItem(); recipe.setInventoryItem(ingredient); recipe.setQuantityRequired(new BigDecimal("15"));
        when(items.findByOrder_IdOrderByCreatedAtAsc(order.getId())).thenReturn(List.of(line));
        when(productRecipes.findByProduct_IdOrderByInventoryItem_NameAsc(p.getId())).thenReturn(List.of(recipe));
        when(ledger.lockItems(Set.of(ingredient.getId()))).thenReturn(Map.of(ingredient.getId(),ingredient));
        service.deductForOrder(order);
        verify(ledger).apply(eq(ingredient),eq(new BigDecimal("-45")),eq(InventoryMovementType.ORDER_DEDUCTION),anyString(),eq(order),isNull());
    }

    @Test void missingTrackedRecipeFailsBeforeStockMutation() {
        Order order = new Order(); order.setId(UUID.randomUUID());
        Product p = new Product(); p.setId(UUID.randomUUID()); p.setInventoryTrackingEnabled(true);
        OrderItem line = new OrderItem(); line.setId(UUID.randomUUID()); line.setProduct(p); line.setProductName("Coffee");
        when(items.findByOrder_IdOrderByCreatedAtAsc(order.getId())).thenReturn(List.of(line));
        assertThrows(BusinessRuleException.class, () -> service.deductForOrder(order));
        verify(ledger,never()).lockItems(anyCollection());
    }

    @Test void restorationUsesOriginalMovementRatherThanCurrentRecipe() {
        Order order = new Order(); order.setId(UUID.randomUUID()); order.setOrderNumber("TEST");
        InventoryItem ingredient = new InventoryItem(); ingredient.setId(UUID.randomUUID());
        InventoryStockMovement movement = new InventoryStockMovement(); movement.setInventoryItem(ingredient);
        movement.setQuantityChange(new BigDecimal("-45"));
        when(movements.findByOrder_IdAndMovementTypeOrderByIdAsc(order.getId(),InventoryMovementType.ORDER_DEDUCTION)).thenReturn(List.of(movement));
        when(ledger.lockItems(Set.of(ingredient.getId()))).thenReturn(Map.of(ingredient.getId(),ingredient));
        service.restoreForCancelledOrder(order);
        verify(ledger).apply(eq(ingredient),eq(new BigDecimal("45")),eq(InventoryMovementType.ORDER_RESTORATION),anyString(),eq(order),isNull());
        verifyNoInteractions(productRecipes,sizeRecipes,optionRecipes);
    }
}
