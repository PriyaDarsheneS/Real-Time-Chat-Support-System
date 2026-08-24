package com.examly.springapp.service;

import com.examly.springapp.model.User;
import com.examly.springapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void createUser_success() {
        User user = new User();
        user.setUsername("alice");
        user.setEmail("alice@example.com");
        user.setPasswordHash("secret");
        user.setRole("CUSTOMER");

        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        User saved = userService.createUser(user);

        assertNotNull(saved);
        assertEquals("alice", saved.getUsername());
        assertEquals("CUSTOMER", saved.getRole());
    }

    @Test
    void getUserById_found() {
        User user = new User();
        user.setUsername("bob");
        user.setEmail("bob@example.com");
        user.setRole("AGENT");

        when(userRepository.findById(7L)).thenReturn(Optional.of(user));

        Optional<User> result = userService.getUserById(7L);

        assertTrue(result.isPresent());
        assertEquals("bob", result.get().getUsername());
    }
}
