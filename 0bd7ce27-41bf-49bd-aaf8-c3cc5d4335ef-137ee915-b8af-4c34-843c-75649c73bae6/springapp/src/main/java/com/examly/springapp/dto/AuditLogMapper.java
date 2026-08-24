package com.examly.springapp.dto;

import com.examly.springapp.model.AuditLog;

public final class AuditLogMapper {

    private AuditLogMapper() {}

    public static AuditLogResponseDto toResponseDto(AuditLog entity) {
        if (entity == null) {
            return null;
        }

        AuditLogResponseDto dto = new AuditLogResponseDto();
        dto.setId(entity.getId());
        dto.setLogId(entity.getLogId());
        dto.setUserId(entity.getUserId());
        dto.setAction(entity.getAction());
        dto.setEntityType(entity.getEntityType());
        dto.setEntityId(entity.getEntityId());
        dto.setTimestamp(entity.getTimestamp());
        dto.setDetails(entity.getDetails());
        dto.setIpAddress(entity.getIpAddress());
        return dto;
    }

    public static AuditLog toEntity(AuditLogRequestDto dto) {
        if (dto == null) {
            return null;
        }

        AuditLog entity = new AuditLog();
        entity.setUserId(dto.getUserId());
        entity.setAction(dto.getAction());
        entity.setEntityType(dto.getEntityType());
        entity.setEntityId(dto.getEntityId());
        entity.setDetails(dto.getDetails());
        entity.setIpAddress(dto.getIpAddress());
        return entity;
    }

    public static AuditLog updateEntity(AuditLogRequestDto dto, AuditLog entity) {
        if (dto == null) {
            return entity;
        }

        if (dto.getUserId() != null) {
            entity.setUserId(dto.getUserId());
        }
        if (dto.getAction() != null) {
            entity.setAction(dto.getAction());
        }
        if (dto.getEntityType() != null) {
            entity.setEntityType(dto.getEntityType());
        }
        if (dto.getEntityId() != null) {
            entity.setEntityId(dto.getEntityId());
        }
        if (dto.getDetails() != null) {
            entity.setDetails(dto.getDetails());
        }
        if (dto.getIpAddress() != null) {
            entity.setIpAddress(dto.getIpAddress());
        }
        return entity;
    }
}
