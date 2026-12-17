package com.brewandbloom.backend.service.loyalty;

import com.brewandbloom.backend.entity.*;
import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.exception.*;
import com.brewandbloom.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import java.math.BigDecimal;
import java.time.Instant;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class LoyaltyService {
    private final JdbcTemplate jdbc;
    private final UserRepository users;
    @Value("${app.loyalty.enabled:false}")
    private boolean enabled;
    private static final long COST = 100;
    private static final String REWARD = "One regular coffee";
    private static final BigDecimal SPEND_PER_POINT = BigDecimal.valueOf(100);

    public record Entry(UUID id, long points, String type, Instant createdAt) {}
    public record Voucher(UUID code, String reward, long cost, Instant issuedAt, Instant redeemedAt) {}
    public record Wallet(boolean enabled, long points, long pointsCost, int lkrPerPoint,
                         String reward, List<Entry> history, List<Voucher> vouchers) {}

    public void earnForPaidBill(Bill bill) {
        if (!enabled) return;
        User customer = bill.getTableSession().getCustomer();
        // No email matching or public receipt claims: only a linked authenticated customer.
        if (customer == null || customer.getRole() != Role.CUSTOMER) return;
        long earned = bill.getSubtotal().divideToIntegralValue(SPEND_PER_POINT).longValueExact();
        if (earned <= 0) return;
        UUID customerId = customer.getId();
        lockBalance(customerId);
        int inserted = jdbc.update("""
            INSERT INTO public.loyalty_entries(id,customer_id,bill_id,points_change)
            VALUES (?,?,?,?) ON CONFLICT (bill_id) DO NOTHING
            """,UUID.randomUUID(),customerId,bill.getId(),earned);
        if (inserted == 1) jdbc.update("UPDATE public.loyalty_accounts SET points=points+?,updated_at=now() WHERE customer_id=?",earned,customerId);
    }

    @Transactional(readOnly=true)
    public Wallet wallet() {
        UUID id = actor(Role.CUSTOMER).getId();
        if (!enabled) return new Wallet(false,0,COST,100,REWARD,List.of(),List.of());
        long balance = jdbc.query("SELECT points FROM public.loyalty_accounts WHERE customer_id=?",
                rs -> rs.next() ? rs.getLong(1) : 0L,id);
        List<Entry> entries = jdbc.query("""
            SELECT id, points_change, CASE WHEN bill_id IS NULL THEN 'REWARD' ELSE 'EARNED' END AS kind, created_at
            FROM public.loyalty_entries WHERE customer_id=? ORDER BY created_at DESC,id DESC LIMIT 50
            """,(rs,n) -> new Entry(rs.getObject("id",UUID.class),rs.getLong("points_change"),rs.getString("kind"),rs.getTimestamp("created_at").toInstant()),id);
        List<Voucher> vouchers = jdbc.query("""
            SELECT * FROM public.loyalty_vouchers WHERE customer_id=?
            ORDER BY (redeemed_at IS NOT NULL), issued_at DESC, id DESC LIMIT 100
            """,(rs,n) -> voucher(rs),id);
        return new Wallet(true,balance,COST,100,REWARD,entries,vouchers);
    }

    public Voucher issue(UUID requestId) {
        requireEnabled();
        UUID id = actor(Role.CUSTOMER).getId();
        long points = lockBalance(id);
        var existing = jdbc.query("SELECT * FROM public.loyalty_vouchers WHERE customer_id=? AND request_id=?",
                (rs,n) -> voucher(rs),id,requestId);
        if (!existing.isEmpty()) return existing.getFirst();
        if (points < COST) throw new BusinessRuleException("Not enough loyalty points.");
        UUID code = UUID.randomUUID();
        jdbc.update("INSERT INTO public.loyalty_vouchers(id,customer_id,request_id,points_cost,reward_name) VALUES (?,?,?,?,?)",
                code,id,requestId,COST,REWARD);
        jdbc.update("INSERT INTO public.loyalty_entries(id,customer_id,voucher_id,points_change) VALUES (?,?,?,?)",
                UUID.randomUUID(),id,code,-COST);
        jdbc.update("UPDATE public.loyalty_accounts SET points=points-?,updated_at=now() WHERE customer_id=?",COST,id);
        return find(code,false);
    }

    @Transactional(readOnly=true)
    public Voucher inspect(UUID code) {
        requireEnabled();
        actor(Role.ADMIN,Role.CASHIER);
        return find(code,false);
    }

    public Voucher redeem(UUID code) {
        requireEnabled();
        User staff = actor(Role.ADMIN,Role.CASHIER);
        Voucher v = find(code,true);
        if (v.redeemedAt() != null) throw new BusinessRuleException("This voucher has already been redeemed.");
        jdbc.update("UPDATE public.loyalty_vouchers SET redeemed_at=now(),redeemed_by=? WHERE id=?",staff.getId(),code);
        return find(code,false);
    }

    private long lockBalance(UUID id) {
        jdbc.update("INSERT INTO public.loyalty_accounts(customer_id) VALUES (?) ON CONFLICT DO NOTHING",id);
        return Objects.requireNonNull(jdbc.queryForObject("SELECT points FROM public.loyalty_accounts WHERE customer_id=? FOR UPDATE",Long.class,id));
    }
    private Voucher find(UUID code, boolean lock) {
        var result = jdbc.query("SELECT * FROM public.loyalty_vouchers WHERE id=?" + (lock ? " FOR UPDATE" : ""),
                (rs,n) -> voucher(rs),code);
        if (result.isEmpty()) throw new ResourceNotFoundException("Voucher not found.");
        return result.getFirst();
    }
    private Voucher voucher(ResultSet rs) throws SQLException {
        var redeemed = rs.getTimestamp("redeemed_at");
        return new Voucher(rs.getObject("id",UUID.class),rs.getString("reward_name"),rs.getLong("points_cost"),
                rs.getTimestamp("issued_at").toInstant(),redeemed==null?null:redeemed.toInstant());
    }
    private User actor(Role... roles) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) throw new AccessDeniedException("Authentication required.");
        return users.findByEmailIgnoreCase(auth.getName()).filter(User::isActive)
                .filter(u -> Arrays.asList(roles).contains(u.getRole()))
                .orElseThrow(() -> new AccessDeniedException("Access denied."));
    }
    private void requireEnabled() {
        if (!enabled) throw new BusinessRuleException("Loyalty rewards are not enabled.");
    }
}
