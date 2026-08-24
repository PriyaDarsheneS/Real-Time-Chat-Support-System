package com.examly.springapp.dto;

import com.examly.springapp.model.SessionQueue;

public final class SessionQueueMapper {

    private SessionQueueMapper() {}

    public static SessionQueueResponseDto toResponseDto(SessionQueue entity) {
        if (entity == null) {
            return null;
        }

        SessionQueueResponseDto dto = new SessionQueueResponseDto();
        dto.setQueueId(entity.getQueueId());
        dto.setCustomerId(entity.getCustomerId());
        dto.setQueueTime(entity.getQueueTime());
        dto.setPriority(entity.getPriority());
        dto.setEstimatedWaitTime(entity.getEstimatedWaitTime());
        dto.setStatus(entity.getStatus());
        dto.setIssueCategory(entity.getIssueCategory());
        dto.setInitialMessage(entity.getInitialMessage());
        return dto;
    }

    public static SessionQueue toEntity(SessionQueueRequestDto dto) {
        if (dto == null) {
            return null;
        }

        SessionQueue entity = new SessionQueue();
        entity.setCustomerId(dto.getCustomerId());
        entity.setPriority(dto.getPriority());
        entity.setEstimatedWaitTime(dto.getEstimatedWaitTime());
        entity.setStatus(dto.getStatus());
        entity.setIssueCategory(dto.getIssueCategory());
        entity.setInitialMessage(dto.getInitialMessage());
        return entity;
    }

    public static SessionQueue updateEntity(SessionQueueRequestDto dto, SessionQueue entity) {
        if (dto == null) {
            return entity;
        }

        if (dto.getCustomerId() != null) {
            entity.setCustomerId(dto.getCustomerId());
        }
        if (dto.getPriority() != null) {
            entity.setPriority(dto.getPriority());
        }
        if (dto.getEstimatedWaitTime() != null) {
            entity.setEstimatedWaitTime(dto.getEstimatedWaitTime());
        }
        if (dto.getStatus() != null) {
            entity.setStatus(dto.getStatus());
        }
        if (dto.getIssueCategory() != null) {
            entity.setIssueCategory(dto.getIssueCategory());
        }
        if (dto.getInitialMessage() != null) {
            entity.setInitialMessage(dto.getInitialMessage());
        }
        return entity;
    }
}
