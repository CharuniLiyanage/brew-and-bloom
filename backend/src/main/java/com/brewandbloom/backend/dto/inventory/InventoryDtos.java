package com.brewandbloom.backend.dto.inventory;

import com.brewandbloom.backend.enums.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class InventoryDtos {
    private InventoryDtos() {}
    public enum Target { PRODUCT, SIZE, OPTION }
    public record ItemInput(@NotBlank @Size(max=150) String name,
                            @Size(max=500) String description,
                            @NotNull InventoryUnit unit,
                            @NotNull @DecimalMin("0") @Digits(integer=11,fraction=3) BigDecimal reorderLevel) {}
    public record Item(UUID id, String name, String description, InventoryUnit unit,
                       BigDecimal currentStock, BigDecimal reorderLevel, boolean active, boolean lowStock) {}
    public record StockInput(@NotNull InventoryMovementType type,
                             @NotNull @Digits(integer=11,fraction=3) BigDecimal quantity,
                             @NotBlank @Size(max=500) String reason) {}
    public record Movement(UUID id, UUID itemId, String itemName, InventoryUnit unit,
                           InventoryMovementType type, BigDecimal change, BigDecimal before,
                           BigDecimal after, String reason, String orderNumber, String actor, Instant createdAt) {}
    public record MovementPage(List<Movement> content, int page, int totalPages, long totalElements) {}
    public record Ingredient(@NotNull UUID itemId,
                             @NotNull @DecimalMin(value="0",inclusive=false) @Digits(integer=11,fraction=3) BigDecimal quantity) {}
    public record RecipeInput(@NotNull @Size(max=100) List<@NotNull @Valid Ingredient> ingredients) {}
    public record RecipeLine(UUID itemId, String name, InventoryUnit unit, BigDecimal quantity) {}
    public record SizeEntry(UUID id, UUID productId, String name, boolean available) {}
    public record ProductEntry(UUID id, String name, boolean tracking, boolean active, List<SizeEntry> sizes) {}
    public record OptionEntry(UUID id, String name, String groupName, UUID groupId, boolean tracking, boolean active) {}
    public record Catalog(List<ProductEntry> products, List<OptionEntry> options) {}
}
