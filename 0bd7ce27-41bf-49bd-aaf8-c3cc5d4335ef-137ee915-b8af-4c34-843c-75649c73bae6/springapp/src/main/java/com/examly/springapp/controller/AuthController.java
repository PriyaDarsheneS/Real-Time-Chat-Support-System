package com.examly.springapp.controller;

import com.examly.springapp.dto.LoginRequest;
import com.examly.springapp.dto.RegisterRequestDto;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.UserRepository;
import com.examly.springapp.security.JwtService;
import com.examly.springapp.service.AuthService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequestDto request) {
        try {
            authService.register(request);
            Map<String, Object> map = new HashMap<>();
            map.put("message", "User registered successfully");
            map.put("status", 200);
            return ResponseEntity.ok(map);
        } catch (RuntimeException e) {
            Map<String, Object> map = new HashMap<>();
            map.put("message", e.getMessage());
            map.put("status", 400);
            return ResponseEntity.badRequest().body(map);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            if (request == null || request.getUsername() == null || request.getPassword() == null) {
                Map<String, Object> map = new HashMap<>();
                map.put("message", "Username and password are required");
                map.put("status", 400);
                return ResponseEntity.badRequest().body(map);
            }

            String username = request.getUsername().trim();
            String password = request.getPassword().trim();

            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, password));

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String token = jwtService.generateToken(userDetails);

            User user = userRepository.findByUsername(username).orElse(null);
            String role = (user != null && user.getRole() != null) ? user.getRole() : "CUSTOMER";
            Long userId = user != null ? user.getUserId() : null;

            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("username", username);
            response.put("role", role);
            response.put("userId", userId);
            response.put("status", 200);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> map = new HashMap<>();
            map.put("message", "Invalid username or password");
            map.put("status", 401);
            return ResponseEntity.status(401).body(map);
        }
    }
}