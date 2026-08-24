package com.examly.springapp.dto;

import com.examly.springapp.model.ChatMessage;

public final class ChatMessageMapper {

    private ChatMessageMapper() {}

    public static ChatMessageResponseDto toResponseDto(ChatMessage entity) {
        if (entity == null) {
            return null;
        }

        ChatMessageResponseDto dto = new ChatMessageResponseDto();
        dto.setId(entity.getId());
        if (entity.getChatSession() != null) {
            dto.setSessionId(entity.getChatSession().getSessionId());
        }
        dto.setSenderId(entity.getSenderId());
        dto.setReceiverId(entity.getReceiverId());
        dto.setContent(entity.getContent());
        dto.setTimestamp(entity.getTimestamp());
        dto.setIsRead(entity.getIsRead());
        dto.setMessageType(entity.getMessageType());
        dto.setEdited(entity.getEdited());
        dto.setEditedTimestamp(entity.getEditedTimestamp());
        dto.setDeliveryStatus(entity.getDeliveryStatus());
        return dto;
    }

    public static ChatMessage toEntity(ChatMessageRequestDto dto) {
        if (dto == null) {
            return null;
        }

        ChatMessage entity = new ChatMessage();
        entity.setSenderId(dto.getSenderId());
        entity.setReceiverId(dto.getReceiverId());
        entity.setContent(dto.getContent());
        entity.setIsRead(dto.getIsRead());
        entity.setMessageType(dto.getMessageType());
        entity.setEdited(dto.getEdited());
        entity.setDeliveryStatus(dto.getDeliveryStatus());
        return entity;
    }

    public static ChatMessageRequestDto toRequestDto(ChatMessage entity) {
        if (entity == null) {
            return null;
        }

        ChatMessageRequestDto dto = new ChatMessageRequestDto();
        if (entity.getChatSession() != null) {
            dto.setSessionId(entity.getChatSession().getSessionId());
        }
        dto.setSenderId(entity.getSenderId());
        dto.setReceiverId(entity.getReceiverId());
        dto.setContent(entity.getContent());
        dto.setIsRead(entity.getIsRead());
        dto.setMessageType(entity.getMessageType());
        dto.setEdited(entity.getEdited());
        dto.setDeliveryStatus(entity.getDeliveryStatus());
        return dto;
    }

    public static ChatMessage updateEntity(ChatMessageRequestDto dto, ChatMessage entity) {
        if (dto == null) {
            return entity;
        }

        if (dto.getSenderId() != null) {
            entity.setSenderId(dto.getSenderId());
        }
        if (dto.getReceiverId() != null) {
            entity.setReceiverId(dto.getReceiverId());
        }
        if (dto.getContent() != null) {
            entity.setContent(dto.getContent());
        }
        if (dto.getIsRead() != null) {
            entity.setIsRead(dto.getIsRead());
        }
        if (dto.getMessageType() != null) {
            entity.setMessageType(dto.getMessageType());
        }
        if (dto.getEdited() != null) {
            entity.setEdited(dto.getEdited());
        }
        if (dto.getDeliveryStatus() != null) {
            entity.setDeliveryStatus(dto.getDeliveryStatus());
        }
        return entity;
    }
}
