package com.examly.springapp.service;

import com.examly.springapp.dto.RegisterRequestDto;
import com.examly.springapp.model.AgentAvailability;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.AgentAvailabilityRepository;
import com.examly.springapp.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired(required = false)
    private AgentAvailabilityRepository agentAvailabilityRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public void register(RegisterRequestDto request) {
        if (request == null) {
            throw new RuntimeException("Registration payload is required");
        }

        String username = request.getUsername() != null ? request.getUsername().trim() : "";
        String email = request.getEmail() != null ? request.getEmail().trim() : "";
        String password = request.getPassword() != null ? request.getPassword().trim() : "";
        String role = request.getRole() != null ? request.getRole().trim().toUpperCase() : "CUSTOMER";

        if (username.isEmpty()) {
            throw new RuntimeException("Username must be provided");
        }
        if (email.isEmpty()) {
            throw new RuntimeException("Email must be provided");
        }
        if (password.isEmpty()) {
            throw new RuntimeException("Password must be provided");
        }

        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Username already exists");
        }

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role.isEmpty() ? "CUSTOMER" : role);
        user.setIsActive(true);
        user.setStatus("ONLINE");
        user.setCreatedDate(LocalDateTime.now());

        userRepository.save(user);

        if ("AGENT".equalsIgnoreCase(role) && agentAvailabilityRepository != null) {
            try {
                if (agentAvailabilityRepository.findByAgentId(username).isEmpty()) {
                    AgentAvailability avail = new AgentAvailability();
                    avail.setAgentId(username);
                    avail.setStatus("AVAILABLE");
                    avail.setMaxConcurrentChats(5);
                    avail.setCurrentChatCount(0);
                    agentAvailabilityRepository.save(avail);
                }
            } catch (Exception ignored) {}
        }
    }
}
