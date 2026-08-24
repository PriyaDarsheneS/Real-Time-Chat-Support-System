package com.examly.springapp.controller;

import com.examly.springapp.dto.UserMapper;
import com.examly.springapp.dto.UserRequestDto;
import com.examly.springapp.dto.UserResponseDto;
import com.examly.springapp.model.User;
import com.examly.springapp.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {
    @Autowired
    private UserService userService;

    @PostMapping
    public ResponseEntity<?> createUser(@Valid @RequestBody UserRequestDto requestDto) {
        User saved = userService.createUserFromDto(requestDto);
        return ResponseEntity.status(201).body(UserMapper.toResponseDto(saved));
    }

    @GetMapping
    public ResponseEntity<List<UserResponseDto>> getAllUsers() {
        List<UserResponseDto> response = userService.getAllUsers().stream()
                .map(UserMapper::toResponseDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        User user = userService.getRequiredUserById(id);
        return ResponseEntity.ok(UserMapper.toResponseDto(user));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {

    userService.deleteUser(id);

    return ResponseEntity.ok("User deleted successfully");
    }
}

