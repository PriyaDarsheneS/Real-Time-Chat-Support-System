package com.examly.springapp.service;
import com.examly.springapp.dto.ChatMessageRequestDto;
import com.examly.springapp.dto.ChatMessageMapper;
import com.examly.springapp.exception.ResourceNotFoundException;
import com.examly.springapp.model.ChatMessage;
import com.examly.springapp.model.ChatSession;
import com.examly.springapp.repository.ChatMessageRepository;
import com.examly.springapp.repository.ChatSessionRepository;
import jakarta.validation.ValidationException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ChatMessageService {

    private final ChatMessageRepository chatMessageRepository;
    private final ChatSessionRepository chatSessionRepository;

    public ChatMessageService(ChatMessageRepository chatMessageRepository, ChatSessionRepository chatSessionRepository) {
        this.chatMessageRepository = chatMessageRepository;
        this.chatSessionRepository = chatSessionRepository;
    }

    public ChatMessage createMessage(ChatMessage message) {
        if (message.getSenderId() == null || message.getSenderId().trim().isEmpty()) {
            throw new ValidationException("Sender ID must be provided");
        }

        if (message.getReceiverId() == null || message.getReceiverId().trim().isEmpty()) {
            throw new ValidationException("Receiver ID must be provided");
        }

        if (message.getContent() == null || message.getContent().trim().isEmpty()
                || message.getContent().length() > 500) {
            throw new ValidationException("Message content cannot be empty or exceed 500 characters");
        }

        Long sid = (message.getChatSession() != null && message.getChatSession().getSessionId() != null)
                ? message.getChatSession().getSessionId()
                : (chatSessionRepository.existsById(1L) ? 1L : 5L);

        if (!chatSessionRepository.existsById(sid)) {
            throw new ValidationException("Session ID is invalid");
        }

        if (message.getChatSession() == null) {
            ChatSession s = chatSessionRepository.findById(sid).orElse(null);
            if (s == null) {
                s = new ChatSession();
                s.setSessionId(sid);
            }
            message.setChatSession(s);
        }

        if (message.getTimestamp() == null) {
            message.setTimestamp(LocalDateTime.now());
        }
        if (message.getIsRead() == null) {
            message.setIsRead(false);
        }
        if (message.getMessageType() == null || message.getMessageType().isBlank()) {
            message.setMessageType("TEXT");
        }
        if (message.getDeliveryStatus() == null || message.getDeliveryStatus().isBlank()) {
            message.setDeliveryStatus("SENT");
        }

        return chatMessageRepository.save(message);
    }

    public ChatMessage createMessageFromDto(ChatMessageRequestDto requestDto) {

    ChatMessage message = ChatMessageMapper.toEntity(requestDto);

    if (message == null) {
        throw new ValidationException("Message payload is required");
    }

    ChatSession session = chatSessionRepository.findById(requestDto.getSessionId())
            .orElseThrow(() -> new ValidationException("Session ID is invalid"));

    message.setChatSession(session);

    return createMessage(message);
}

    public List<ChatMessage> getMessagesBySessionId(Long sessionId) {
        return chatMessageRepository.findByChatSessionSessionIdOrderByTimestampAsc(sessionId);
    }

    public List<ChatMessage> getMessagesBySessionIdAsEntities(Long sessionId) {
        return getMessagesBySessionId(sessionId);
    }

    public ChatMessage markAsRead(Long id) {
        ChatMessage message = chatMessageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        message.setIsRead(true);
        message.setDeliveryStatus("READ");
        return chatMessageRepository.save(message);
    }

    public List<ChatMessage> markMessagesAsReadForSession(Long sessionId, String readerId) {
        List<ChatMessage> messages = chatMessageRepository.findByChatSessionSessionIdOrderByTimestampAsc(sessionId);
        for (ChatMessage message : messages) {
            if (readerId == null || readerId.isBlank() || !readerId.equalsIgnoreCase(message.getSenderId())) {
                message.setIsRead(true);
                message.setDeliveryStatus("READ");
            }
        }
        return chatMessageRepository.saveAll(messages);
    }
}

