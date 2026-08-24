package com.examly.springapp.dto;

import com.examly.springapp.model.AgentAvailability;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

public final class AgentAvailabilityMapper {

    private AgentAvailabilityMapper() {}
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm:ss");

    public static AgentAvailabilityResponseDto toResponseDto(AgentAvailability entity) {
        if (entity == null) {
            return null;
        }

        AgentAvailabilityResponseDto dto = new AgentAvailabilityResponseDto();
        dto.setAvailabilityId(entity.getAvailabilityId());
        dto.setAgentId(entity.getAgentId());
        dto.setStatus(entity.getStatus());
        dto.setMaxConcurrentChats(entity.getMaxConcurrentChats());
        dto.setCurrentChatCount(entity.getCurrentChatCount());
        dto.setLastStatusUpdate(entity.getLastStatusUpdate());
        dto.setShiftStart(entity.getShiftStart());
        dto.setShiftEnd(entity.getShiftEnd());
        dto.setSkills(entity.getSkills());
        dto.setLanguages(entity.getLanguages());
        return dto;
    }

    public static AgentAvailability toEntity(AgentAvailabilityRequestDto dto) {
        if (dto == null) {
            return null;
        }

        AgentAvailability entity = new AgentAvailability();
        entity.setAgentId(dto.getAgentId());
        entity.setStatus(dto.getStatus());
        entity.setMaxConcurrentChats(dto.getMaxConcurrentChats());
        entity.setCurrentChatCount(dto.getCurrentChatCount());
        if (dto.getShiftStart() != null) {
            entity.setShiftStart(LocalTime.parse(dto.getShiftStart(), TIME_FORMATTER));
        }
        if (dto.getShiftEnd() != null) {
            entity.setShiftEnd(LocalTime.parse(dto.getShiftEnd(), TIME_FORMATTER));
        }
        entity.setSkills(dto.getSkills());
        entity.setLanguages(dto.getLanguages());
        return entity;
    }

    public static AgentAvailability updateEntity(AgentAvailabilityRequestDto dto, AgentAvailability entity) {
        if (dto == null) {
            return entity;
        }

        if (dto.getAgentId() != null) {
            entity.setAgentId(dto.getAgentId());
        }
        if (dto.getStatus() != null) {
            entity.setStatus(dto.getStatus());
        }
        if (dto.getMaxConcurrentChats() != null) {
            entity.setMaxConcurrentChats(dto.getMaxConcurrentChats());
        }
        if (dto.getCurrentChatCount() != null) {
            entity.setCurrentChatCount(dto.getCurrentChatCount());
        }
        if (dto.getShiftStart() != null) {
            entity.setShiftStart(LocalTime.parse(dto.getShiftStart(), TIME_FORMATTER));
        }
        if (dto.getShiftEnd() != null) {
            entity.setShiftEnd(LocalTime.parse(dto.getShiftEnd(), TIME_FORMATTER));
        }
        if (dto.getSkills() != null) {
            entity.setSkills(dto.getSkills());
        }
        if (dto.getLanguages() != null) {
            entity.setLanguages(dto.getLanguages());
        }
        return entity;
    }
}
