package com.examly.springapp.dto;

import com.examly.springapp.model.CustomerProfile;

public final class CustomerProfileMapper {

    private CustomerProfileMapper() {}

    public static CustomerProfileResponseDto toResponseDto(CustomerProfile entity) {
        if (entity == null) {
            return null;
        }

        CustomerProfileResponseDto dto = new CustomerProfileResponseDto();
        dto.setProfileId(entity.getProfileId());
        dto.setCustomerId(entity.getCustomerId());
        dto.setFirstName(entity.getFirstName());
        dto.setLastName(entity.getLastName());
        dto.setEmail(entity.getEmail());
        dto.setPhone(entity.getPhone());
        dto.setPreferences(entity.getPreferences());
        dto.setAccountType(entity.getAccountType());
        dto.setRegistrationDate(entity.getRegistrationDate());
        dto.setLastInteraction(entity.getLastInteraction());
        dto.setTotalSessions(entity.getTotalSessions());
        dto.setAverageSatisfaction(entity.getAverageSatisfaction());
        return dto;
    }

    public static CustomerProfile toEntity(CustomerProfileRequestDto dto) {
        if (dto == null) {
            return null;
        }

        CustomerProfile entity = new CustomerProfile();
        entity.setCustomerId(dto.getCustomerId());
        entity.setFirstName(dto.getFirstName());
        entity.setLastName(dto.getLastName());
        entity.setEmail(dto.getEmail());
        entity.setPhone(dto.getPhone());
        entity.setPreferences(dto.getPreferences());
        entity.setAccountType(dto.getAccountType());
        return entity;
    }

    public static CustomerProfile updateEntity(CustomerProfileRequestDto dto, CustomerProfile entity) {
        if (dto == null) {
            return entity;
        }

        if (dto.getCustomerId() != null) {
            entity.setCustomerId(dto.getCustomerId());
        }
        if (dto.getFirstName() != null) {
            entity.setFirstName(dto.getFirstName());
        }
        if (dto.getLastName() != null) {
            entity.setLastName(dto.getLastName());
        }
        if (dto.getEmail() != null) {
            entity.setEmail(dto.getEmail());
        }
        if (dto.getPhone() != null) {
            entity.setPhone(dto.getPhone());
        }
        if (dto.getPreferences() != null) {
            entity.setPreferences(dto.getPreferences());
        }
        if (dto.getAccountType() != null) {
            entity.setAccountType(dto.getAccountType());
        }
        return entity;
    }
}
