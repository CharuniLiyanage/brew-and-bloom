package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.CustomizationGroupRequest;
import com.brewandbloom.backend.dto.response.CustomizationGroupResponse;
import com.brewandbloom.backend.entity.CustomizationGroup;
import com.brewandbloom.backend.entity.CustomizationOption;
import com.brewandbloom.backend.exception.DuplicateResourceException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.CustomizationGroupRepository;
import com.brewandbloom.backend.repository.CustomizationOptionRepository;
import com.brewandbloom.backend.service.CustomizationGroupService;
import com.brewandbloom.backend.util.MenuMapper;
import com.brewandbloom.backend.util.MenuWriteLock;
import com.brewandbloom.backend.util.SlugUtil;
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
public class CustomizationGroupServiceImpl
        implements CustomizationGroupService {

    private final CustomizationGroupRepository
            customizationGroupRepository;

    private final CustomizationOptionRepository
            customizationOptionRepository;

    private final MenuWriteLock menuWriteLock;

    // CREATE GROUP

    @Override
    @Transactional
    public CustomizationGroupResponse createGroup(
            CustomizationGroupRequest request
    ) {
        String name = validateName(request.getName());

        if (customizationGroupRepository
                .existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException(
                    "A customization group with this name already exists"
            );
        }

        String slug = SlugUtil.generateSlug(name);

        if (slug.length() > 120) {
            throw new IllegalArgumentException(
                    "Generated group slug is too long"
            );
        }

        if (customizationGroupRepository.existsBySlug(slug)) {
            throw new DuplicateResourceException(
                    "A customization group with this slug already exists"
            );
        }

        CustomizationGroup group = new CustomizationGroup();

        group.setName(name);
        group.setSlug(slug);

        applyGroupData(group, request);

        return mapToResponse(
                customizationGroupRepository.saveAndFlush(group)
        );
    }

    // UPDATE GROUP

    @Override
    @Transactional
    public CustomizationGroupResponse updateGroup(
            UUID groupId,
            CustomizationGroupRequest request
    ) {
        CustomizationGroup group =
                menuWriteLock.lockGroup(groupId);

        String name = validateName(request.getName());

        if (customizationGroupRepository
                .existsByNameIgnoreCaseAndIdNot(
                        name, groupId
                )) {
            throw new DuplicateResourceException(
                    "Another customization group with this name already exists"
            );
        }

        validateSelectionRange(request);

        long defaultCount = customizationOptionRepository
                .countByCustomizationGroup_IdAndDefaultOptionTrueAndActiveTrueAndAvailableTrue(
                        groupId
                );

        if (defaultCount > request.getMaxSelections()) {
            throw new IllegalArgumentException(
                    "Maximum selections cannot be lower "
                            + "than the current number of default options"
            );
        }

        group.setName(name);

        // Preserve existing slug.

        applyGroupData(group, request);

        return mapToResponse(
                customizationGroupRepository.saveAndFlush(group)
        );
    }

    // GET GROUP BY ID

    @Override
    public CustomizationGroupResponse getGroupById(
            UUID groupId
    ) {
        return mapToResponse(findGroup(groupId));
    }

    // GET ALL GROUPS

    @Override
    public List<CustomizationGroupResponse> getAllGroups() {

        return mapGroups(
                customizationGroupRepository
                        .findAllByOrderByDisplayOrderAscNameAsc()
        );
    }

    // GET ACTIVE GROUPS

    @Override
    public List<CustomizationGroupResponse> getActiveGroups() {

        return mapGroups(
                customizationGroupRepository
                        .findByActiveTrueOrderByDisplayOrderAscNameAsc()
        );
    }

    // GET INACTIVE GROUPS

    @Override
    public List<CustomizationGroupResponse> getInactiveGroups() {

        return mapGroups(
                customizationGroupRepository
                        .findByActiveFalseOrderByDisplayOrderAscNameAsc()
        );
    }

    // ACTIVATE GROUP

    @Override
    @Transactional
    public CustomizationGroupResponse activateGroup(
            UUID groupId
    ) {
        CustomizationGroup group =
                menuWriteLock.lockGroup(groupId);

        group.setActive(true);

        return mapToResponse(
                customizationGroupRepository.saveAndFlush(group)
        );
    }

    // DEACTIVATE GROUP

    @Override
    @Transactional
    public CustomizationGroupResponse deactivateGroup(
            UUID groupId
    ) {
        CustomizationGroup group =
                menuWriteLock.lockGroup(groupId);

        group.setActive(false);

        return mapToResponse(
                customizationGroupRepository.saveAndFlush(group)
        );
    }

    // PRIVATE HELPERS

    private CustomizationGroup findGroup(UUID groupId) {

        return customizationGroupRepository
                .findById(groupId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Customization group not found"
                        )
                );
    }

    private String validateName(String value) {

        String name = ValidationUtil.requiredText(
                value, "Group name"
        );

        if (name.length() > 100) {
            throw new IllegalArgumentException(
                    "Group name cannot exceed 100 characters"
            );
        }

        return name;
    }

    private void validateSelectionRange(
            CustomizationGroupRequest request
    ) {
        Integer min = request.getMinSelections();
        Integer max = request.getMaxSelections();

        if (min == null || max == null
                || min < 0
                || max < 1
                || max < min) {

            throw new IllegalArgumentException(
                    "Invalid customization selection range"
            );
        }
    }

    private void applyGroupData(
            CustomizationGroup group,
            CustomizationGroupRequest request
    ) {
        validateSelectionRange(request);

        if (request.getActive() == null) {
            throw new IllegalArgumentException(
                    "Group active status is required"
            );
        }

        group.setDescription(
                ValidationUtil.optionalText(
                        request.getDescription()
                )
        );

        group.setMinSelections(
                request.getMinSelections()
        );

        group.setMaxSelections(
                request.getMaxSelections()
        );

        group.setDisplayOrder(
                ValidationUtil.validateDisplayOrder(
                        request.getDisplayOrder()
                )
        );

        group.setActive(request.getActive());
    }

    private List<CustomizationGroupResponse> mapGroups(
            List<CustomizationGroup> groups
    ) {
        if (groups.isEmpty()) {
            return List.of();
        }

        List<UUID> groupIds = groups.stream()
                .map(CustomizationGroup::getId)
                .toList();

        Map<UUID, List<CustomizationOption>> optionsByGroup =
                customizationOptionRepository
                        .findByCustomizationGroup_IdInOrderByDisplayOrderAscNameAsc(groupIds)
                        .stream()
                        .collect(Collectors.groupingBy(
                                option -> option.getCustomizationGroup().getId()
                        ));

        return groups.stream()
                .map(group -> MenuMapper.toGroupResponse(
                        group,
                        optionsByGroup.getOrDefault(group.getId(), List.of())
                ))
                .toList();
    }

    private CustomizationGroupResponse mapToResponse(
            CustomizationGroup group
    ) {
        List<CustomizationOption> options =
                customizationOptionRepository
                        .findByCustomizationGroup_IdOrderByDisplayOrderAscNameAsc(
                                group.getId()
                        );

        return MenuMapper.toGroupResponse(
                group, options
        );
    }
}
