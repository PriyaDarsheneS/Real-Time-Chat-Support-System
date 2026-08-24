package com.examly.springapp.controller;

import com.examly.springapp.model.AgentAvailability;
import com.examly.springapp.service.AgentAvailabilityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/availability")
public class AgentAvailabilityController {

    @Autowired
    private AgentAvailabilityService service;

    @Autowired
    private com.examly.springapp.repository.UserRepository userRepository;

    @PostMapping
    public ResponseEntity<AgentAvailability> create(@RequestBody AgentAvailability availability) {
        return ResponseEntity.ok(service.save(availability));
    }

    @GetMapping
    public ResponseEntity<List<AgentAvailability>> getAll() {
        return ResponseEntity.ok(service.findAll());
    }

    @GetMapping("/{agentId}")
    public ResponseEntity<?> getByAgentId(@PathVariable String agentId) {
        Optional<AgentAvailability> found = service.findByAgentId(agentId);
        if (found.isPresent()) {
            return ResponseEntity.ok(found.get());
        }
        try {
            Long numericId = Long.parseLong(agentId);
            Optional<AgentAvailability> byId = service.findById(numericId);
            if (byId.isPresent()) {
                return ResponseEntity.ok(byId.get());
            }
        } catch (NumberFormatException ignored) {
        }
        // Return default online availability object if not registered yet
        AgentAvailability defaultAvail = new AgentAvailability();
        defaultAvail.setAgentId(agentId);
        defaultAvail.setStatus("AVAILABLE");
        defaultAvail.setMaxConcurrentChats(5);
        defaultAvail.setCurrentChatCount(0);
        defaultAvail.setLastStatusUpdate(LocalDateTime.now());
        return ResponseEntity.ok(defaultAvail);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<AgentAvailability>> getByStatus(@PathVariable String status) {
        List<AgentAvailability> all = service.findAll();
        List<AgentAvailability> filtered = all.stream()
                .filter(a -> a.getStatus() != null && a.getStatus().equalsIgnoreCase(status))
                .toList();
        return ResponseEntity.ok(filtered);
    }

    @PutMapping("/agent/{agentId}/status")
    public ResponseEntity<?> updateAgentStatus(@PathVariable String agentId, @RequestBody java.util.Map<String, String> body) {
        String newStatus = body.getOrDefault("status", "AVAILABLE").toUpperCase();
        Optional<AgentAvailability> existing = service.findByAgentId(agentId);
        AgentAvailability avail;
        if (existing.isPresent()) {
            avail = existing.get();
        } else {
            avail = new AgentAvailability();
            avail.setAgentId(agentId);
            avail.setMaxConcurrentChats(5);
            avail.setCurrentChatCount(0);
        }
        avail.setStatus(newStatus);
        avail.setLastStatusUpdate(LocalDateTime.now());
        AgentAvailability saved = service.save(avail);

        // Sync with users table in MySQL
        try {
            userRepository.findByUsername(agentId).ifPresent(user -> {
                switch (newStatus) {
                    case "AVAILABLE" -> user.setStatus("ONLINE");
                    case "BUSY" -> user.setStatus("BUSY");
                    case "BREAK" -> user.setStatus("AWAY");
                    case "OFFLINE" -> user.setStatus("OFFLINE");
                    default -> user.setStatus("ONLINE");
                }
                userRepository.save(user);
            });
        } catch (Exception ignored) {
        }

        return ResponseEntity.ok(saved);
    }
}

