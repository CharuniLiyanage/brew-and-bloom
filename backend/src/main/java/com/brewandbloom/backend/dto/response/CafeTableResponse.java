package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.TableDisplayStatus;
import com.brewandbloom.backend.enums.TableLocation;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class CafeTableResponse {

    private UUID id;

    private String tableNumber;

    private String name;

    private Integer seatingCapacity;

    private TableLocation location;

    private TableOperationalStatus operationalStatus;

    private TableDisplayStatus displayStatus;

    private boolean active;

    private boolean deviceAssigned;

    private UUID deviceId;

    private String deviceName;

    private boolean deviceOnline;

    private Instant deviceLastSeenAt;

    private boolean occupied;

    private UUID currentSessionId;

    private String currentSessionNumber;

    private TableSessionStatus currentSessionStatus;

    private Integer currentGuestCount;

    private Instant createdAt;

    private Instant updatedAt;

}