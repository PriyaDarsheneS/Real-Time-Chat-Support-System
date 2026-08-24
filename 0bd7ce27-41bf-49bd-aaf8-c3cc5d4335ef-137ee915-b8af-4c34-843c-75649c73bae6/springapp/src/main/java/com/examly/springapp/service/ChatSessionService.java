package com.examly.springapp.service;

import com.examly.springapp.dto.ChatSessionRequestDto;
import com.examly.springapp.dto.ChatSessionMapper;
import com.examly.springapp.exception.ResourceNotFoundException;
import com.examly.springapp.model.ChatSession;
import com.examly.springapp.repository.ChatSessionRepository;
import jakarta.validation.ValidationException;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ChatSessionService {

    private final ChatSessionRepository repository;
    private final UserRepository userRepository;

    public ChatSessionService(ChatSessionRepository repository, UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    public ChatSession createSession(ChatSession session) {
        if (session.getCustomerId() == null || session.getCustomerId().trim().isEmpty()) {
            throw new ValidationException("Customer ID must be provided");
        }
        if (session.getAgentId() == null || session.getAgentId().trim().isEmpty()) {
            throw new ValidationException("Agent ID must be provided");
        }
        session.setStartTime(LocalDateTime.now());
        session.setStatus("ACTIVE");
        return repository.save(session);
    }

    public ChatSession createSessionFromDto(ChatSessionRequestDto requestDto) {
        ChatSession session = ChatSessionMapper.toEntity(requestDto);

        if (session == null) {
            throw new ValidationException("Session payload is required");
        }

        User user = null;
        if (requestDto.getUserId() != null) {
            user = userRepository.findById(requestDto.getUserId()).orElse(null);
        }
        if (user == null && requestDto.getCustomerId() != null) {
            user = userRepository.findByUsername(requestDto.getCustomerId()).orElse(null);
        }
        if (user == null) {
            String uname = requestDto.getCustomerId() != null ? requestDto.getCustomerId() : "customer";
            user = new User();
            user.setUsername(uname);
            user.setEmail(uname + "@chatsupport.com");
            user.setPasswordHash("$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi");
            user.setRole("CUSTOMER");
            user.setStatus("ONLINE");
            try {
                user = userRepository.save(user);
            } catch (Exception e) {
                user = userRepository.findAll().stream().findFirst().orElse(null);
            }
        }

        if (user != null) {
            session.setUser(user);
        }

        return createSession(session);
    }
    public Optional<ChatSession> getSessionById(Long id) {
        return repository.findById(id);
    }

    public ChatSession closeSession(Long id) {
        ChatSession session = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found"));
        session.setEndTime(LocalDateTime.now());
        session.setStatus("CLOSED");
        return repository.save(session);
    }

    public List<ChatSession> getAllSessions() {
        return repository.findAll();
    }

    public void deleteSession(Long id) {
        ChatSession session = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found"));
        repository.delete(session);
    }
}
