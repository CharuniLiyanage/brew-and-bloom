package com.brewandbloom.backend.service.inventory;

import com.brewandbloom.backend.entity.*;
import com.brewandbloom.backend.enums.*;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.repository.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowCallbackHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(propagation = Propagation.MANDATORY)
public class InventoryLedger {
    private static final long RECIPE_LOCK = 42011403912L;
    private static final BigDecimal MAX = new BigDecimal("99999999999.999");
    private final InventoryItemRepository items;
    private final InventoryStockMovementRepository movements;
    private final EntityManager em;
    private final JdbcTemplate jdbc;

    // Shared by concurrent checkouts; exclusive for recipe/tracking configuration.
    // Transaction-scoped PostgreSQL lock is also valid through a transaction pooler.
    public void lockRecipes(boolean exclusive) {
        String fn = exclusive ? "pg_advisory_xact_lock" : "pg_advisory_xact_lock_shared";
        jdbc.query("select " + fn + "(?)", (RowCallbackHandler) rs -> {}, RECIPE_LOCK);
    }

    public Map<UUID, InventoryItem> lockItems(Collection<UUID> ids) {
        Map<UUID, InventoryItem> result = new LinkedHashMap<>();
        if (ids.isEmpty()) return result;
        for (InventoryItem item : items.findAllByIdsForUpdate(ids)) {
            // Recipe entity graphs can have loaded the old stock before the row lock.
            em.refresh(item, LockModeType.PESSIMISTIC_WRITE);
            result.put(item.getId(), item);
        }
        if (result.size() != new HashSet<>(ids).size())
            throw new BusinessRuleException("An inventory ingredient no longer exists.");
        return result;
    }

    public static void validateQuantity(BigDecimal quantity, InventoryUnit unit) {
        if (quantity == null || quantity.abs().compareTo(MAX) > 0
                || quantity.stripTrailingZeros().scale() > 3)
            throw new BusinessRuleException("Quantity must fit 11 whole digits and 3 decimal places.");
        if (unit == InventoryUnit.PIECE && quantity.stripTrailingZeros().scale() > 0)
            throw new BusinessRuleException("Piece quantities must be whole numbers.");
    }

    public void apply(InventoryItem item, BigDecimal delta, InventoryMovementType type,
                      String reason, Order order, User actor) {
        validateQuantity(delta, item.getUnit());
        if (delta.signum() == 0) throw new BusinessRuleException("Stock change cannot be zero.");
        BigDecimal before = item.getCurrentStock();
        BigDecimal after = before.add(delta);
        validateQuantity(after, item.getUnit());
        if (after.signum() < 0)
            throw new BusinessRuleException("Insufficient stock: " + item.getName() + ".");
        if (!item.isActive() && type != InventoryMovementType.ORDER_RESTORATION)
            throw new BusinessRuleException("Inventory item is inactive: " + item.getName() + ".");
        InventoryStockMovement movement = new InventoryStockMovement();
        movement.setInventoryItem(item);
        movement.setMovementType(type);
        movement.setQuantityChange(delta);
        movement.setQuantityBefore(before);
        movement.setQuantityAfter(after);
        movement.setReason(reason);
        movement.setOrder(order);
        movement.setCreatedBy(actor);
        item.setCurrentStock(after);
        movements.save(movement);
    }
}
