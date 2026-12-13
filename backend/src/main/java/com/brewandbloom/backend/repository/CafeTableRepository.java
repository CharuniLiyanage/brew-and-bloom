package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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
}