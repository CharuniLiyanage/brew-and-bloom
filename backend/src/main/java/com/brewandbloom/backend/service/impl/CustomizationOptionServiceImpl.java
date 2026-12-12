package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.CustomizationOptionRequest;
import com.brewandbloom.backend.dto.response.CustomizationOptionResponse;
import com.brewandbloom.backend.entity.CustomizationGroup;
import com.brewandbloom.backend.entity.CustomizationOption;
import com.brewandbloom.backend.exception.DuplicateResourceException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.CustomizationGroupRepository;
import com.brewandbloom.backend.repository.CustomizationOptionRepository;
import com.brewandbloom.backend.service.CustomizationOptionService;
import com.brewandbloom.backend.util.MenuMapper;
import com.brewandbloom.backend.util.MenuWriteLock;
import com.brewandbloom.backend.util.ValidationUtil;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CustomizationOptionServiceImpl
        implements CustomizationOptionService {

    private final CustomizationGroupRepository
            customizationGroupRepository;

    private final CustomizationOptionRepository
            customizationOptionRepository;

    private final MenuWriteLock menuWriteLock;

    // CREATE OPTION

    @Override
    @Transactional
    public CustomizationOptionResponse createOption(
            UUID groupId,
            CustomizationOptionRequest request
    ) {
        CustomizationGroup group =
                menuWriteLock.lockGroup(groupId);

        String name = validateName(request.getName());

        if (customizationOptionRepository
                .existsByCustomizationGroup_IdAndNameIgnoreCase(
                        groupId, name
                )) {
            throw new DuplicateResourceException(
                    "An option with this name already exists"
            );
        }

        validateDefaultStatus(
                group,
                null,
                request.getDefaultOption(),
                request.getActive(),
                request.getAvailable()
        );

        CustomizationOption option =
                new CustomizationOption();

        option.setCustomizationGroup(group);
        option.setName(name);

        applyOptionData(option, request);

        return saveOption(option);
    }

    // UPDATE OPTION

    @Override
    @Transactional
    public CustomizationOptionResponse updateOption(
            UUID groupId,
            UUID optionId,
            CustomizationOptionRequest request
    ) {
        CustomizationGroup group =
                menuWriteLock.lockGroup(groupId);

        CustomizationOption option =
                findOption(groupId, optionId);

        String name = validateName(request.getName());

        if (customizationOptionRepository
                .existsByCustomizationGroup_IdAndNameIgnoreCaseAndIdNot(
                        groupId, name, optionId
                )) {
            throw new DuplicateResourceException(
                    "Another option with this name already exists"
            );
        }

        validateDefaultStatus(
                group,
                optionId,
                request.getDefaultOption(),
                request.getActive(),
                request.getAvailable()
        );

        option.setName(name);

        applyOptionData(option, request);

        return saveOption(option);
    }

    // GET OPTION BY ID

    @Override
    public CustomizationOptionResponse getOptionById(
            UUID groupId,
            UUID optionId
    ) {
        return MenuMapper.toOptionResponse(
                findOption(groupId, optionId)
        );
    }

    // GET ALL OPTIONS

    @Override
    public List<CustomizationOptionResponse> getAllOptions(
            UUID groupId
    ) {
        findGroup(groupId);

        return customizationOptionRepository
                .findByCustomizationGroup_IdOrderByDisplayOrderAscNameAsc(
                        groupId
                )
                .stream()
                .map(MenuMapper::toOptionResponse)
                .toList();
    }

    // GET AVAILABLE OPTIONS

    @Override
    public List<CustomizationOptionResponse> getAvailableOptions(
            UUID groupId
    ) {
        CustomizationGroup group = findGroup(groupId);

        if (!group.isActive()) {
            throw new ResourceNotFoundException(
                    "Customization group not found"
            );
        }

        return customizationOptionRepository
                .findByCustomizationGroup_IdAndActiveTrueAndAvailableTrueOrderByDisplayOrderAscNameAsc(
                        groupId
                )
                .stream()
                .map(MenuMapper::toOptionResponse)
                .toList();
    }

    // ACTIVATE OPTION

    @Override
    @Transactional
    public CustomizationOptionResponse activateOption(
            UUID groupId,
            UUID optionId
    ) {
        CustomizationGroup group =
                menuWriteLock.lockGroup(groupId);

        CustomizationOption option =
                findOption(groupId, optionId);

        validateDefaultStatus(
                group,
                optionId,
                option.isDefaultOption(),
                true,
                option.isAvailable()
        );

        option.setActive(true);

        return saveOption(option);
    }

    // DEACTIVATE OPTION

    @Override
    @Transactional
    public CustomizationOptionResponse deactivateOption(
            UUID groupId,
            UUID optionId
    ) {
        menuWriteLock.lockGroup(groupId);

        CustomizationOption option =
                findOption(groupId, optionId);

        option.setActive(false);
        option.setDefaultOption(false);

        return saveOption(option);
    }

    // UPDATE AVAILABILITY

    @Override
    @Transactional
    public CustomizationOptionResponse updateAvailability(
            UUID groupId,
            UUID optionId,
            boolean available
    ) {
        CustomizationGroup group =
                menuWriteLock.lockGroup(groupId);

        CustomizationOption option =
                findOption(groupId, optionId);

        if (!available) {
            option.setDefaultOption(false);
        }

        validateDefaultStatus(
                group,
                optionId,
                option.isDefaultOption(),
                option.isActive(),
                available
        );

        option.setAvailable(available);

        return saveOption(option);
    }

    // UPDATE DEFAULT STATUS

    @Override
    @Transactional
    public CustomizationOptionResponse updateDefaultStatus(
            UUID groupId,
            UUID optionId,
            boolean defaultOption
    ) {
        CustomizationGroup group =
                menuWriteLock.lockGroup(groupId);

        CustomizationOption option =
                findOption(groupId, optionId);

        validateDefaultStatus(
                group,
                optionId,
                defaultOption,
                option.isActive(),
                option.isAvailable()
        );

        option.setDefaultOption(defaultOption);

        return saveOption(option);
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

    private CustomizationOption findOption(
            UUID groupId,
            UUID optionId
    ) {
        return customizationOptionRepository
                .findByIdAndCustomizationGroup_Id(
                        optionId, groupId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Customization option not found"
                        )
                );
    }

    private String validateName(String value) {

        String name = ValidationUtil.requiredText(
                value, "Option name"
        );

        if (name.length() > 100) {
            throw new IllegalArgumentException(
                    "Option name cannot exceed 100 characters"
            );
        }

        return name;
    }

    private void validateDefaultStatus(
            CustomizationGroup group,
            UUID excludedOptionId,
            Boolean defaultOption,
            Boolean active,
            Boolean available
    ) {
        if (defaultOption == null
                || active == null
                || available == null) {

            throw new IllegalArgumentException(
                    "Option status fields are required"
            );
        }

        if (!defaultOption) {
            return;
        }

        if (!active || !available) {
            throw new IllegalArgumentException(
                    "A default option must be active and available"
            );
        }

        long existingDefaults;

        if (excludedOptionId == null) {

            existingDefaults = customizationOptionRepository
                    .countByCustomizationGroup_IdAndDefaultOptionTrueAndActiveTrueAndAvailableTrue(
                            group.getId()
                    );

        } else {

            existingDefaults = customizationOptionRepository
                    .countByCustomizationGroup_IdAndDefaultOptionTrueAndActiveTrueAndAvailableTrueAndIdNot(
                            group.getId(),
                            excludedOptionId
                    );
        }

        if (existingDefaults >= group.getMaxSelections()) {
            throw new IllegalArgumentException(
                    "Maximum number of default options reached"
            );
        }
    }

    private void applyOptionData(
            CustomizationOption option,
            CustomizationOptionRequest request
    ) {
        option.setDescription(
                ValidationUtil.optionalText(
                        request.getDescription()
                )
        );

        option.setAdditionalPrice(
                ValidationUtil.validatePrice(
                        request.getAdditionalPrice(),
                        "Additional price"
                )
        );

        option.setImageUrl(
                ValidationUtil.validateImageUrl(
                        request.getImageUrl()
                )
        );

        option.setDisplayOrder(
                ValidationUtil.validateDisplayOrder(
                        request.getDisplayOrder()
                )
        );

        option.setDefaultOption(
                request.getDefaultOption()
        );

        option.setAvailable(request.getAvailable());
        option.setActive(request.getActive());
    }

    private CustomizationOptionResponse saveOption(
            CustomizationOption option
    ) {
        return MenuMapper.toOptionResponse(
                customizationOptionRepository.saveAndFlush(option)
        );
    }
}