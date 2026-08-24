package com.examly.springapp.dto;
import java.util.stream.Collectors;
import com.examly.springapp.model.ChatSession;


public final class ChatSessionMapper {

    private ChatSessionMapper() {}

    public static ChatSessionResponseDto toResponseDto(ChatSession entity) {
    if (entity == null) {
        return null;
    }
     
    ChatSessionResponseDto dto = new ChatSessionResponseDto();
    dto.setSessionId(entity.getSessionId());
    dto.setCustomerId(entity.getCustomerId());
    dto.setAgentId(entity.getAgentId());
    dto.setStartTime(entity.getStartTime());
    dto.setEndTime(entity.getEndTime());
    dto.setStatus(entity.getStatus());
    dto.setSatisfactionRating(entity.getSatisfactionRating());
    dto.setFeedbackComments(entity.getFeedbackComments());
    dto.setPriority(entity.getPriority());
    dto.setTags(entity.getTags());
    dto.setCreatedDate(entity.getCreatedDate());
    dto.setLastUpdated(entity.getLastUpdated());

        try {
            if (entity.getChatMessages() != null) {
                dto.setChatMessages(
                        entity.getChatMessages()
                                .stream()
                                .map(ChatMessageMapper::toResponseDto)
                                .collect(Collectors.toList())
                );
            } else {
                dto.setChatMessages(new java.util.ArrayList<>());
            }
        } catch (Exception e) {
            dto.setChatMessages(new java.util.ArrayList<>());
        }
        return dto;
}

    public static ChatSession toEntity(ChatSessionRequestDto dto) {
        if (dto == null) {
            return null;
        }

        ChatSession entity = new ChatSession();
        entity.setCustomerId(dto.getCustomerId());
        entity.setAgentId(dto.getAgentId());
        entity.setStatus(dto.getStatus());
        entity.setPriority(dto.getPriority());
        entity.setTags(dto.getTags());
        entity.setSatisfactionRating(dto.getSatisfactionRating());
        entity.setFeedbackComments(dto.getFeedbackComments());
        return entity;
    }
}

