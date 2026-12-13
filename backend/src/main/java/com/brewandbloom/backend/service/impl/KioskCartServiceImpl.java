package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.CartItemRequest;
import com.brewandbloom.backend.dto.request.CartQuantityRequest;
import com.brewandbloom.backend.dto.response.CartResponse;

import com.brewandbloom.backend.entity.Cart;
import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.entity.TableDevice;
import com.brewandbloom.backend.entity.TableSession;

import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.CartRepository;
import com.brewandbloom.backend.repository.CafeTableRepository;
import com.brewandbloom.backend.repository.TableDeviceRepository;
import com.brewandbloom.backend.repository.TableSessionRepository;

import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.KioskCartService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class KioskCartServiceImpl implements KioskCartService {

    private final CartRepository cartRepository;

    private final CafeTableRepository tableRepository;

    private final TableDeviceRepository deviceRepository;

    private final TableSessionRepository sessionRepository;

    private final CartServiceImpl cartOperations;

    private static final EnumSet<TableSessionStatus>
            OPEN_STATUSES = EnumSet.of(
            TableSessionStatus.ACTIVE,
            TableSessionStatus.BILL_REQUESTED
    );

    // ==========================================
    // GET SESSION CART
    // ==========================================

    @Override
    public CartResponse getCart(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        TableSession session = lockSession(
                principal,
                sessionId,
                false
        );

        CartResponse response = cartRepository
                .findBySessionIdForUpdate(session.getId())
                .map(cartOperations::buildCartResponse)
                .orElseGet(cartOperations::buildEmptyCartResponse);

        if (session.getStatus()
                == TableSessionStatus.BILL_REQUESTED) {

            return CartResponse.builder()
                    .cartId(response.getCartId())
                    .items(response.getItems())
                    .itemCount(response.getItemCount())
                    .totalQuantity(response.getTotalQuantity())
                    .invalidItemCount(response.getInvalidItemCount())
                    .subtotal(response.getSubtotal())
                    .currency(response.getCurrency())
                    .checkoutAllowed(false)
                    .createdAt(response.getCreatedAt())
                    .updatedAt(response.getUpdatedAt())
                    .build();
        }

        return response;
    }

    // ==========================================
    // ADD ITEM
    // ==========================================

    @Override
    public CartResponse addItem(
            DevicePrincipal principal,
            UUID sessionId,
            CartItemRequest request
    ) {

        TableSession session =
                lockSession(principal, sessionId, true);

        Cart cart = cartRepository
                .findBySessionIdForUpdate(session.getId())
                .orElseGet(() -> {

                    Cart newCart = new Cart();

                    newCart.setTableSession(session);

                    return cartRepository.saveAndFlush(newCart);
                });

        return cartOperations.addItemToCart(
                cart,
                request
        );
    }

    // ==========================================
    // UPDATE ITEM CONFIGURATION
    // ==========================================

    @Override
    public CartResponse updateItem(
            DevicePrincipal principal,
            UUID sessionId,
            UUID itemId,
            CartItemRequest request
    ) {

        TableSession session =
                lockSession(principal, sessionId, true);

        return cartOperations.updateCartItem(
                getExistingCart(session),
                itemId,
                request
        );
    }

    // ==========================================
    // UPDATE ITEM QUANTITY
    // ==========================================

    @Override
    public CartResponse updateQuantity(
            DevicePrincipal principal,
            UUID sessionId,
            UUID itemId,
            CartQuantityRequest request
    ) {

        TableSession session =
                lockSession(principal, sessionId, true);

        return cartOperations.updateCartItemQuantity(
                getExistingCart(session),
                itemId,
                request
        );
    }

    // ==========================================
    // REMOVE ITEM
    // ==========================================

    @Override
    public CartResponse removeItem(
            DevicePrincipal principal,
            UUID sessionId,
            UUID itemId
    ) {

        TableSession session =
                lockSession(principal, sessionId, true);

        return cartOperations.removeCartItem(
                getExistingCart(session),
                itemId
        );
    }

    // ==========================================
    // CLEAR CART
    // ==========================================

    @Override
    public CartResponse clearCart(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        TableSession session =
                lockSession(principal, sessionId, true);

        return cartRepository
                .findBySessionIdForUpdate(session.getId())
                .map(cartOperations::clearCartContents)
                .orElseGet(cartOperations::buildEmptyCartResponse);
    }

    // ==========================================
    // SESSION SECURITY
    // Lock order:
    // Table -> Device -> Session -> Cart
    // ==========================================

    private TableSession lockSession(
            DevicePrincipal principal,
            UUID sessionId,
            boolean requireActive
    ) {

        // Validate device authentication

        if (principal == null) {

            throw new BadCredentialsException(
                    "Device authentication required"
            );
        }

        // Lock assigned table

        CafeTable table = tableRepository
                .findByIdForUpdate(principal.tableId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );

        // Lock registered device

        TableDevice device = deviceRepository
                .findByIdForUpdate(principal.deviceId())
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Device not registered"
                        )
                );

        // Validate device status and table assignment

        if (device.getStatus() != TableDeviceStatus.ACTIVE
                || !device.getTable().getId()
                .equals(table.getId())) {

            throw new BadCredentialsException(
                    "Invalid device assignment"
            );
        }

        // Validate table availability

        if (!table.isActive()
                || table.getOperationalStatus()
                != TableOperationalStatus.OPERATIONAL) {

            throw new BusinessRuleException(
                    "This table is currently unavailable"
            );
        }

        // Find and lock current open session

        TableSession session = sessionRepository
                .findOpenSessionForUpdate(
                        table.getId(),
                        OPEN_STATUSES
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No open table session found"
                        )
                );

        // Validate session ownership

        if (!session.getId().equals(sessionId)
                || !session.getDevice().getId()
                .equals(device.getId())) {

            throw new ResourceNotFoundException(
                    "Session not found"
            );
        }

        // Prevent cart changes after bill request

        if (requireActive
                && session.getStatus()
                != TableSessionStatus.ACTIVE) {

            throw new BusinessRuleException(
                    "This session no longer accepts cart changes"
            );
        }

        return session;
    }

    // ==========================================
    // GET EXISTING SESSION CART
    // ==========================================

    private Cart getExistingCart(
            TableSession session
    ) {

        return cartRepository
                .findBySessionIdForUpdate(session.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Session cart not found"
                        )
                );
    }
}