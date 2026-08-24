package com.examly.springapp.controller;

import com.examly.springapp.dto.ChatSessionMapper;
import com.examly.springapp.dto.ChatSessionRequestDto;
import com.examly.springapp.model.ChatSession;
import com.examly.springapp.service.ChatSessionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/sessions")
public class ChatSessionController {

    private final ChatSessionService chatSessionService;

    public ChatSessionController(ChatSessionService chatSessionService) {
        this.chatSessionService = chatSessionService;
    }

    @PostMapping
    public ResponseEntity<?> createSession(@Valid @RequestBody ChatSessionRequestDto requestDto) {
        ChatSession saved = chatSessionService.createSessionFromDto(requestDto);
        return ResponseEntity.status(201).body(ChatSessionMapper.toResponseDto(saved));
    }

    @GetMapping
    public ResponseEntity<java.util.List<ChatSession>> getAllSessions() {
        return ResponseEntity.ok(chatSessionService.getAllSessions());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getSessionById(@PathVariable Long id) {
        try {
            Optional<ChatSession> session = chatSessionService.getSessionById(id);
            if (session.isEmpty()) {
                Map<String, String> map = new HashMap<>();
                map.put("message", "Session not found");
                return ResponseEntity.status(404).body(map);
            }
            return ResponseEntity.ok(session.get());
        } catch (Exception e) {
            Map<String, String> map = new HashMap<>();
            map.put("message", "Session not found");
            return ResponseEntity.status(404).body(map);
        }
    }

    @PutMapping("/{id}/close")
    public ResponseEntity<?> closeSession(@PathVariable Long id) {
        try {
            ChatSession closed = chatSessionService.closeSession(id);
            return ResponseEntity.ok(closed);
        } catch (Exception e) {
            Map<String, String> map = new HashMap<>();
            map.put("message", "Session not found");
            return ResponseEntity.status(404).body(map);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSession(@PathVariable Long id) {
        try {
            chatSessionService.deleteSession(id);
            Map<String, String> map = new HashMap<>();
            map.put("message", "Session deleted successfully");
            return ResponseEntity.ok(map);
        } catch (Exception e) {
            Map<String, String> map = new HashMap<>();
            map.put("message", "Session not found");
            return ResponseEntity.status(404).body(map);
        }
    }
}
