package com.brewandbloom.backend.service.inventory;

import com.brewandbloom.backend.entity.*;
import com.brewandbloom.backend.enums.*;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.repository.*;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.jdbc.core.JdbcTemplate;
import java.math.BigDecimal;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class InventoryLedgerTest {
    private final InventoryStockMovementRepository movements = mock(InventoryStockMovementRepository.class);
    private final InventoryLedger ledger = new InventoryLedger(mock(InventoryItemRepository.class),
            movements, mock(EntityManager.class), mock(JdbcTemplate.class));

    private InventoryItem item(InventoryUnit unit, String amount) {
        InventoryItem item = new InventoryItem();
        item.setName("Test ingredient");
        item.setUnit(unit);
        item.setCurrentStock(new BigDecimal(amount));
        return item;
    }

    @Test void stockInRecordsBeforeAndAfter() {
        InventoryItem item = item(InventoryUnit.GRAM,"100");
        ledger.apply(item,new BigDecimal("25.250"),InventoryMovementType.STOCK_IN,"Delivery",null,new User());
        var captured = ArgumentCaptor.forClass(InventoryStockMovement.class);
        verify(movements).save(captured.capture());
        assertEquals(0,new BigDecimal("125.250").compareTo(item.getCurrentStock()));
        assertEquals(0,new BigDecimal("100").compareTo(captured.getValue().getQuantityBefore()));
        assertEquals(0,new BigDecimal("125.250").compareTo(captured.getValue().getQuantityAfter()));
    }

    @Test void insufficientStockDoesNotCreateMovement() {
        InventoryItem item = item(InventoryUnit.PIECE,"2");
        assertThrows(BusinessRuleException.class, () -> ledger.apply(item,new BigDecimal("-3"),
                InventoryMovementType.ORDER_DEDUCTION,"Order",new Order(),null));
        assertEquals(new BigDecimal("2"),item.getCurrentStock());
        verifyNoInteractions(movements);
    }

    @Test void prohibitsFractionalPieces() {
        assertThrows(BusinessRuleException.class, () -> InventoryLedger.validateQuantity(new BigDecimal("0.5"),InventoryUnit.PIECE));
        assertDoesNotThrow(() -> InventoryLedger.validateQuantity(new BigDecimal("2.000"),InventoryUnit.PIECE));
    }

    @Test void rejectsOverPrecisionAndOverflow() {
        assertThrows(BusinessRuleException.class, () -> InventoryLedger.validateQuantity(new BigDecimal("0.0001"),InventoryUnit.GRAM));
        assertThrows(BusinessRuleException.class, () -> InventoryLedger.validateQuantity(new BigDecimal("100000000000"),InventoryUnit.GRAM));
    }

    @Test void inactiveItemsCannotBeDeductedButCanBeRestored() {
        InventoryItem item = item(InventoryUnit.GRAM,"0"); item.setActive(false);
        assertThrows(BusinessRuleException.class, () -> ledger.apply(item,BigDecimal.ONE,
                InventoryMovementType.STOCK_IN,"Delivery",null,new User()));
        ledger.apply(item,BigDecimal.TEN,InventoryMovementType.ORDER_RESTORATION,"Cancelled",new Order(),null);
        assertEquals(BigDecimal.TEN,item.getCurrentStock());
    }
}
