package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.ProductCustomizationGroupRequest;
import com.brewandbloom.backend.dto.response.ProductCustomizationGroupResponse;

import java.util.List;
import java.util.UUID;

public interface ProductCustomizationService {

    ProductCustomizationGroupResponse assignGroup(
            UUID productId,
            ProductCustomizationGroupRequest request
    );

    ProductCustomizationGroupResponse updateAssignment(
            UUID productId,
            UUID assignmentId,
            ProductCustomizationGroupRequest request
    );

    ProductCustomizationGroupResponse getAssignmentById(
            UUID productId,
            UUID assignmentId
    );

    List<ProductCustomizationGroupResponse> getAllAssignments(
            UUID productId
    );

    List<ProductCustomizationGroupResponse> getActiveAssignments(
            UUID productId
    );

    ProductCustomizationGroupResponse activateAssignment(
            UUID productId,
            UUID assignmentId
    );

    ProductCustomizationGroupResponse deactivateAssignment(
            UUID productId,
            UUID assignmentId
    );
}