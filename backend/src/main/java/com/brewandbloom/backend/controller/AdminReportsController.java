package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.exception.BusinessRuleException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api/admin/reports")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasRole('ADMIN')")
public class AdminReportsController {
    private final JdbcTemplate jdbc;
    private static final ZoneId ZONE = ZoneId.of("Asia/Colombo");

    public record DailySales(LocalDate date, long paidBills, BigDecimal sales) {}
    public record Count(String status, long count) {}
    public record TopProduct(UUID id, String name, long quantity, BigDecimal sales) {}
    public record Report(LocalDate from, LocalDate to, String timeZone, String currency, long paidBills,
                         BigDecimal revenue, BigDecimal averageBill, List<DailySales> dailySales,
                         List<Count> orderStatuses, List<TopProduct> products, List<Count> reservationStatuses,
                         long lowStockItems) {}

    @GetMapping
    @Transactional(readOnly=true)
    public Report report(@RequestParam("from") @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate from,
                         @RequestParam("to") @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate to) {
        if (from.isAfter(to) || ChronoUnit.DAYS.between(from,to) > 365)
            throw new BusinessRuleException("Select a date range of at most 366 days.");
        LocalDate today = LocalDate.now(ZONE);
        if (from.isBefore(today.minusYears(20)) || to.isAfter(today.plusYears(1)))
            throw new BusinessRuleException("Date range is outside the reporting period.");
        Timestamp start=Timestamp.from(from.atStartOfDay(ZONE).toInstant());
        Timestamp end=Timestamp.from(to.plusDays(1).atStartOfDay(ZONE).toInstant());
        List<DailySales> recorded = jdbc.query("""
                SELECT CAST(paid_at AT TIME ZONE 'Asia/Colombo' AS date) AS sale_date,
                       count(*) AS paid_bills, coalesce(sum(total_amount),0) AS sales
                FROM public.bills WHERE status='PAID' AND currency='LKR' AND paid_at >= ? AND paid_at < ?
                GROUP BY sale_date ORDER BY sale_date
                """,(rs,n)->new DailySales(rs.getObject("sale_date",LocalDate.class),rs.getLong("paid_bills"),rs.getBigDecimal("sales")),start,end);
        var days = new HashMap<LocalDate,DailySales>();
        for (DailySales d : recorded) days.put(d.date(),d);
        var daily = from.datesUntil(to.plusDays(1)).map(d -> days.getOrDefault(d,new DailySales(d,0,BigDecimal.ZERO))).toList();
        long count = daily.stream().mapToLong(DailySales::paidBills).sum();
        BigDecimal revenue = daily.stream().map(DailySales::sales).reduce(BigDecimal.ZERO,BigDecimal::add);
        BigDecimal average = count == 0 ? BigDecimal.ZERO : revenue.divide(BigDecimal.valueOf(count),2,java.math.RoundingMode.HALF_UP);
        var orders = jdbc.query("""
                SELECT status,count(*) AS status_count FROM public.orders
                WHERE created_at>=? AND created_at<? GROUP BY status ORDER BY status
                """,(rs,n)->new Count(rs.getString("status"),rs.getLong("status_count")),start,end);
        // Paid product sales use persisted order-item prices, not current menu prices.
        var top = jdbc.query("""
                SELECT oi.product_id,max(oi.product_name) AS name,sum(oi.quantity) AS quantity,sum(oi.total_price) AS sales
                FROM public.order_items oi JOIN public.orders o ON o.id=oi.order_id
                WHERE o.status='COMPLETED' AND EXISTS (
                  SELECT 1 FROM public.bills b WHERE b.table_session_id=o.table_session_id
                  AND b.status='PAID' AND b.currency='LKR' AND b.paid_at>=? AND b.paid_at<?
                ) GROUP BY oi.product_id ORDER BY sales DESC,oi.product_id LIMIT 10
                """,(rs,n)->new TopProduct(rs.getObject("product_id",UUID.class),rs.getString("name"),rs.getLong("quantity"),rs.getBigDecimal("sales")),start,end);
        var reservations = jdbc.query("""
                SELECT status,count(*) AS status_count FROM public.reservations
                WHERE start_at>=? AND start_at<? GROUP BY status ORDER BY status
                """,(rs,n)->new Count(rs.getString("status"),rs.getLong("status_count")),start,end);
        long low = Objects.requireNonNull(jdbc.queryForObject("""
                SELECT count(*) FROM public.inventory_items WHERE is_active=true AND current_stock<=reorder_level
                """,Long.class));
        return new Report(from,to,ZONE.getId(),"LKR",count,revenue,average,daily,orders,top,reservations,low);
    }

    // Database failures are not authentication failures. Keep the admin logged in
    // and return a safe message; the original cause belongs in server logs only.
    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, String>> handleReportDataError(DataAccessException exception) {
        log.error("Admin reports query failed", exception);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("message", "Reports could not be generated. Please check the backend logs and try again."));
    }
}
