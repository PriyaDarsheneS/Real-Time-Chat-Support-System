package com.examly.springapp.dto;

import com.examly.springapp.model.Notification;

public final class NotificationMapper {

    private NotificationMapper() {}

    public static NotificationResponseDto toResponseDto(Notification entity) {
        if (entity == null) {
            return null;
        }

        NotificationResponseDto dto = new NotificationResponseDto();
        dto.setId(entity.getId());
        dto.setNotificationId(entity.getNotificationId());
        dto.setUserId(entity.getUserId());
        dto.setMessage(entity.getMessage());
        dto.setType(entity.getType());
        dto.setIsRead(entity.getIsRead());
        dto.setCreatedDate(entity.getCreatedDate());
        dto.setPriority(entity.getPriority());
        return dto;
    }

    public static Notification toEntity(NotificationRequestDto dto) {
        if (dto == null) {
            return null;
        }

        Notification entity = new Notification();
        entity.setUserId(dto.getUserId());
        entity.setMessage(dto.getMessage());
        entity.setType(dto.getType());
        entity.setIsRead(dto.getIsRead());
        entity.setPriority(dto.getPriority());
        return entity;
    }

    public static Notification updateEntity(NotificationRequestDto dto, Notification entity) {
        if (dto == null) {
            return entity;
        }

        if (dto.getUserId() != null) {
            entity.setUserId(dto.getUserId());
        }
        if (dto.getMessage() != null) {
            entity.setMessage(dto.getMessage());
        }
        if (dto.getType() != null) {
            entity.setType(dto.getType());
        }
        if (dto.getIsRead() != null) {
            entity.setIsRead(dto.getIsRead());
        }
        if (dto.getPriority() != null) {
            entity.setPriority(dto.getPriority());
        }
        return entity;
    }
}
