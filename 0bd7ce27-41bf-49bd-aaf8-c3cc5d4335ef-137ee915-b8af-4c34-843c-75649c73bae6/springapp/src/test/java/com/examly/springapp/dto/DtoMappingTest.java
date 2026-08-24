package com.examly.springapp.dto;

import com.examly.springapp.model.ChatMessage;
import com.examly.springapp.model.ChatSession;
import com.examly.springapp.model.User;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class DtoMappingTest {

    @Test
    void chatMessageMapping_roundTrip() {
        ChatMessage entity = new ChatMessage();
        entity.setSenderId("cust123");
        entity.setReceiverId("agent456");
        entity.setContent("Hello from DTO test");
        entity.setIsRead(false);

        ChatMessageRequestDto requestDto = ChatMessageMapper.toRequestDto(entity);
        ChatMessage mappedEntity = ChatMessageMapper.toEntity(requestDto);

        assertEquals(entity.getSenderId(), mappedEntity.getSenderId());
        assertEquals(entity.getReceiverId(), mappedEntity.getReceiverId());
        assertEquals(entity.getContent(), mappedEntity.getContent());
        assertEquals(entity.getIsRead(), mappedEntity.getIsRead());
    }

    @Test
    void sessionAndUserMapping_populateResponseDtos() {
        ChatSession session = new ChatSession();
        session.setSessionId(55L);
        session.setCustomerId("cust1");
        session.setAgentId("agent1");
        session.setStatus("ACTIVE");

        User user = new User();
        user.setUserId(77L);
        user.setUsername("jdoe");
        user.setEmail("jdoe@example.com");
        user.setRole("CUSTOMER");
        user.setStatus("ONLINE");

        ChatSessionResponseDto sessionDto = ChatSessionMapper.toResponseDto(session);
        UserResponseDto userDto = UserMapper.toResponseDto(user);

        assertNotNull(sessionDto);
        assertEquals(session.getSessionId(), sessionDto.getSessionId());
        assertEquals(session.getCustomerId(), sessionDto.getCustomerId());
        assertEquals(session.getAgentId(), sessionDto.getAgentId());
        assertEquals(session.getStatus(), sessionDto.getStatus());

        assertNotNull(userDto);
        assertEquals(user.getUserId(), userDto.getUserId());
        assertEquals(user.getUsername(), userDto.getUsername());
        assertEquals(user.getEmail(), userDto.getEmail());
        assertEquals(user.getRole(), userDto.getRole());
        assertEquals(user.getStatus(), userDto.getStatus());
    }
}
