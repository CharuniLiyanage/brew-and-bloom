package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.ProductCustomizationGroupRequest;
import com.brewandbloom.backend.dto.response.ProductCustomizationGroupResponse;
import com.brewandbloom.backend.entity.Product;
import com.brewandbloom.backend.entity.CustomizationGroup;
import com.brewandbloom.backend.entity.CustomizationOption;
import com.brewandbloom.backend.entity.ProductCustomizationGroup;
import com.brewandbloom.backend.exception.DuplicateResourceException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.ProductRepository;
import com.brewandbloom.backend.repository.CustomizationOptionRepository;
import com.brewandbloom.backend.repository.ProductCustomizationGroupRepository;
import com.brewandbloom.backend.service.ProductCustomizationService;
import com.brewandbloom.backend.util.MenuMapper;
import com.brewandbloom.backend.util.MenuWriteLock;
import com.brewandbloom.backend.util.ValidationUtil;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductCustomizationServiceImpl
        implements ProductCustomizationService {

    private final ProductRepository productRepository;

    private final CustomizationOptionRepository
            customizationOptionRepository;

    private final ProductCustomizationGroupRepository
            productCustomizationGroupRepository;

    private final MenuWriteLock menuWriteLock;

    // ASSIGN CUSTOMIZATION GROUP

    @Override
    @Transactional
    public ProductCustomizationGroupResponse assignGroup(
            UUID productId,
            ProductCustomizationGroupRequest request
    ) {
        Product product =
                menuWriteLock.lockProduct(productId);

        if (request.getCustomizationGroupId() == null) {
            throw new IllegalArgumentException(
                    "Customization group is required"
            );
        }

        CustomizationGroup group =
                menuWriteLock.lockGroup(
                        request.getCustomizationGroupId()
                );

        if (productCustomizationGroupRepository
                .existsByProduct_IdAndCustomizationGroup_Id(
                        productId, group.getId()
                )) {
            throw new DuplicateResourceException(
                    "This customization group is already assigned "
                            + "to the product"
            );
        }

        ProductCustomizationGroup assignment =
                new ProductCustomizationGroup();

        assignment.setProduct(product);
        assignment.setCustomizationGroup(group);

        applyAssignmentData(assignment, request);

        return saveAssignment(assignment);
    }

    // UPDATE ASSIGNMENT

    @Override
    @Transactional
    public ProductCustomizationGroupResponse updateAssignment(
            UUID productId,
            UUID assignmentId,
            ProductCustomizationGroupRequest request
    ) {
        menuWriteLock.lockProduct(productId);

        ProductCustomizationGroup assignment =
                findAssignment(productId, assignmentId);

        UUID currentGroupId =
                assignment.getCustomizationGroup().getId();

        if (!currentGroupId.equals(
                request.getCustomizationGroupId()
        )) {
            throw new IllegalArgumentException(
                    "The assigned group cannot be changed. "
                            + "Deactivate this assignment and create "
                            + "a new assignment instead"
            );
        }

        menuWriteLock.lockGroup(currentGroupId);

        applyAssignmentData(assignment, request);

        return saveAssignment(assignment);
    }

    // GET ASSIGNMENT BY ID

    @Override
    public ProductCustomizationGroupResponse getAssignmentById(
            UUID productId,
            UUID assignmentId
    ) {
        return mapAdminResponse(
                findAssignment(productId, assignmentId)
        );
    }

    // GET ALL ASSIGNMENTS

    @Override
    public List<ProductCustomizationGroupResponse>
    getAllAssignments(UUID productId) {

        findProduct(productId);

        return mapAssignments(
                productCustomizationGroupRepository
                        .findByProduct_IdOrderByDisplayOrderAscCustomizationGroup_NameAsc(
                                productId
                        ),
                false
        );
    }

    // GET ACTIVE ASSIGNMENTS FOR CUSTOMER MENU

    @Override
    public List<ProductCustomizationGroupResponse>
    getActiveAssignments(UUID productId) {

        Product product = findProduct(productId);

        if (!product.isActive()
                || !product.getCategory().isActive()) {

            throw new ResourceNotFoundException(
                    "Product not found"
            );
        }

        if (!product.isAvailable()) {
            return List.of();
        }

        return mapAssignments(
                productCustomizationGroupRepository
                        .findByProduct_IdAndActiveTrueAndCustomizationGroup_ActiveTrueOrderByDisplayOrderAscCustomizationGroup_NameAsc(
                                productId
                        ),
                true
        );
    }

    // ACTIVATE ASSIGNMENT

    @Override
    @Transactional
    public ProductCustomizationGroupResponse activateAssignment(
            UUID productId,
            UUID assignmentId
    ) {
        menuWriteLock.lockProduct(productId);

        ProductCustomizationGroup assignment =
                findAssignment(productId, assignmentId);

        CustomizationGroup group =
                menuWriteLock.lockGroup(
                        assignment.getCustomizationGroup().getId()
                );

        validateGroupForActivation(group);

        assignment.setActive(true);

        return saveAssignment(assignment);
    }

    // DEACTIVATE ASSIGNMENT

    @Override
    @Transactional
    public ProductCustomizationGroupResponse deactivateAssignment(
            UUID productId,
            UUID assignmentId
    ) {
        menuWriteLock.lockProduct(productId);

        ProductCustomizationGroup assignment =
                findAssignment(productId, assignmentId);

        assignment.setActive(false);

        return saveAssignment(assignment);
    }

    // PRIVATE HELPERS

    private Product findProduct(UUID productId) {

        return productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found"
                        )
                );
    }

    private ProductCustomizationGroup findAssignment(
            UUID productId,
            UUID assignmentId
    ) {
        return productCustomizationGroupRepository
                .findByIdAndProduct_Id(
                        assignmentId, productId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product customization assignment not found"
                        )
                );
    }

    private void validateGroupForActivation(
            CustomizationGroup group
    ) {
        if (!group.isActive()) {
            throw new IllegalArgumentException(
                    "Cannot activate an assignment for an inactive group"
            );
        }

        long availableOptions = customizationOptionRepository
                .countByCustomizationGroup_IdAndActiveTrueAndAvailableTrue(
                        group.getId()
                );

        if (availableOptions < group.getMinSelections()) {
            throw new IllegalArgumentException(
                    "The group does not have enough available options "
                            + "to satisfy its minimum selections"
            );
        }
    }

    private void applyAssignmentData(
            ProductCustomizationGroup assignment,
            ProductCustomizationGroupRequest request
    ) {
        if (request.getActive() == null) {
            throw new IllegalArgumentException(
                    "Assignment active status is required"
            );
        }

        if (request.getActive()) {
            validateGroupForActivation(
                    assignment.getCustomizationGroup()
            );
        }

        assignment.setDisplayOrder(
                ValidationUtil.validateDisplayOrder(
                        request.getDisplayOrder()
                )
        );

        assignment.setActive(request.getActive());
    }

    private ProductCustomizationGroupResponse saveAssignment(
            ProductCustomizationGroup assignment
    ) {
        return mapAdminResponse(
                productCustomizationGroupRepository
                        .saveAndFlush(assignment)
        );
    }

    private ProductCustomizationGroupResponse mapAdminResponse(
            ProductCustomizationGroup assignment
    ) {
        List<CustomizationOption> options =
                customizationOptionRepository
                        .findByCustomizationGroup_IdOrderByDisplayOrderAscNameAsc(
                                assignment.getCustomizationGroup().getId()
                        );

        return MenuMapper.toAssignmentResponse(
                assignment, options
        );
    }

    private List<ProductCustomizationGroupResponse> mapAssignments(
            List<ProductCustomizationGroup> assignments,
            boolean publicMenu
    ) {
        if (assignments.isEmpty()) {
            return List.of();
        }

        List<UUID> groupIds = assignments.stream()
                .map(assignment -> assignment.getCustomizationGroup().getId())
                .distinct()
                .toList();

        List<CustomizationOption> options = publicMenu
                ? customizationOptionRepository
                .findByCustomizationGroup_IdInAndActiveTrueAndAvailableTrueOrderByDisplayOrderAscNameAsc(groupIds)
                : customizationOptionRepository
                .findByCustomizationGroup_IdInOrderByDisplayOrderAscNameAsc(groupIds);

        Map<UUID, List<CustomizationOption>> optionsByGroup =
                options.stream()
                        .collect(Collectors.groupingBy(
                                option -> option.getCustomizationGroup().getId()
                        ));

        return assignments.stream()
                .map(assignment -> MenuMapper.toAssignmentResponse(
                        assignment,
                        optionsByGroup.getOrDefault(
                                assignment.getCustomizationGroup().getId(),
                                List.of()
                        )
                ))
                .toList();
    }
}
