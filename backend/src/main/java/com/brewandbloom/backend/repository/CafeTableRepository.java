package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CafeTableRepository
        extends JpaRepository<CafeTable, UUID> {

    Optional<CafeTable> findByTableNumberIgnoreCase(
            String tableNumber
    );

    boolean existsByTableNumberIgnoreCase(
            String tableNumber
    );

    boolean existsByTableNumberIgnoreCaseAndIdNot(
            String tableNumber,
            UUID id
    );

    List<CafeTable> findAllByOrderByTableNumberAsc();

    List<CafeTable> findByActiveTrueOrderByTableNumberAsc();

    List<CafeTable> findByActiveFalseOrderByTableNumberAsc();

    List<CafeTable> findByActiveTrueAndOperationalStatus(
            TableOperationalStatus operationalStatus
    );

    long countByActiveTrue();

    long countByActiveFalse();

    long countByActiveTrueAndOperationalStatus(
            TableOperationalStatus operationalStatus
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT t
            FROM CafeTable t
            WHERE t.id = :tableId
            """)
    Optional<CafeTable> findByIdForUpdate(
            @Param("tableId") UUID tableId
    );

    // Read-only availability: eligible tables with a registered active device.
    @Query("""
            SELECT t.id
            FROM CafeTable t
            WHERE t.active = true
              AND t.operationalStatus = :operationalStatus
              AND t.seatingCapacity >= :guestCount
              AND EXISTS (
                  SELECT d.id
                  FROM TableDevice d
                  WHERE d.table.id = t.id
                    AND d.status = :deviceStatus
              )
            """)
    List<UUID> findReservationAvailabilityCandidateIds(
            @Param("operationalStatus") TableOperationalStatus operationalStatus,
            @Param("guestCount") Integer guestCount,
            @Param("deviceStatus") TableDeviceStatus deviceStatus
    );

    // Fetch near-term occupied table IDs once, rather than once per slot.
    @Query("""
            SELECT t.id
            FROM CafeTable t
            WHERE t.id IN :tableIds
              AND EXISTS (
                  SELECT s.id
                  FROM TableSession s
                  WHERE s.table.id = t.id
                    AND s.status IN :statuses
              )
            """)
    List<UUID> findCandidateTableIdsWithOpenSessions(
            @Param("tableIds") Collection<UUID> tableIds,
            @Param("statuses") Collection<TableSessionStatus> statuses
    );
}
