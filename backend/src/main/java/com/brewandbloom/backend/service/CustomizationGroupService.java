package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.CustomizationGroupRequest;
import com.brewandbloom.backend.dto.response.CustomizationGroupResponse;

import java.util.List;
import java.util.UUID;

public interface CustomizationGroupService {

    CustomizationGroupResponse createGroup(
            CustomizationGroupRequest request
    );

    CustomizationGroupResponse updateGroup(
            UUID groupId,
            CustomizationGroupRequest request
    );

    CustomizationGroupResponse getGroupById(
            UUID groupId
    );

    List<CustomizationGroupResponse> getAllGroups();

    List<CustomizationGroupResponse> getActiveGroups();

    List<CustomizationGroupResponse> getInactiveGroups();

    CustomizationGroupResponse activateGroup(
            UUID groupId
    );

    CustomizationGroupResponse deactivateGroup(
            UUID groupId
    );
}