package com.examly.springapp.dto;

import com.examly.springapp.model.ChatAnalytics;

public final class ChatAnalyticsMapper {

    private ChatAnalyticsMapper() {}

    public static ChatAnalyticsResponseDto toResponseDto(ChatAnalytics entity) {
        if (entity == null) {
            return null;
        }

        ChatAnalyticsResponseDto dto = new ChatAnalyticsResponseDto();
        dto.setAnalyticsId(entity.getAnalyticsId());
        dto.setSessionId(entity.getSessionId());
        dto.setAgentId(entity.getAgentId());
        dto.setResponseTime(entity.getResponseTime());
        dto.setResolutionTime(entity.getResolutionTime());
        dto.setMessageCount(entity.getMessageCount());
        dto.setSatisfactionRating(entity.getSatisfactionRating());
        dto.setFirstResponseTime(entity.getFirstResponseTime());
        dto.setTransferCount(entity.getTransferCount());
        dto.setEscalated(entity.getEscalated());
        dto.setCreatedDate(entity.getCreatedDate());
        return dto;
    }

    public static ChatAnalytics toEntity(ChatAnalyticsRequestDto dto) {
        if (dto == null) {
            return null;
        }

        ChatAnalytics entity = new ChatAnalytics();
        entity.setSessionId(dto.getSessionId());
        entity.setAgentId(dto.getAgentId());
        entity.setResponseTime(dto.getResponseTime());
        entity.setResolutionTime(dto.getResolutionTime());
        entity.setMessageCount(dto.getMessageCount());
        entity.setSatisfactionRating(dto.getSatisfactionRating());
        entity.setFirstResponseTime(dto.getFirstResponseTime());
        entity.setTransferCount(dto.getTransferCount());
        entity.setEscalated(dto.getEscalated());
        return entity;
    }

    public static ChatAnalytics updateEntity(ChatAnalyticsRequestDto dto, ChatAnalytics entity) {
        if (dto == null) {
            return entity;
        }

        if (dto.getSessionId() != null) {
            entity.setSessionId(dto.getSessionId());
        }
        if (dto.getAgentId() != null) {
            entity.setAgentId(dto.getAgentId());
        }
        if (dto.getResponseTime() != null) {
            entity.setResponseTime(dto.getResponseTime());
        }
        if (dto.getResolutionTime() != null) {
            entity.setResolutionTime(dto.getResolutionTime());
        }
        if (dto.getMessageCount() != null) {
            entity.setMessageCount(dto.getMessageCount());
        }
        if (dto.getSatisfactionRating() != null) {
            entity.setSatisfactionRating(dto.getSatisfactionRating());
        }
        if (dto.getFirstResponseTime() != null) {
            entity.setFirstResponseTime(dto.getFirstResponseTime());
        }
        if (dto.getTransferCount() != null) {
            entity.setTransferCount(dto.getTransferCount());
        }
        if (dto.getEscalated() != null) {
            entity.setEscalated(dto.getEscalated());
        }
        return entity;
    }
}
