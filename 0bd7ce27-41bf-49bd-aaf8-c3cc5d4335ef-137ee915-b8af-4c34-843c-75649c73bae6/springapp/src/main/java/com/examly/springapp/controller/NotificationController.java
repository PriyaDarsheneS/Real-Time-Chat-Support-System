package com.examly.springapp.controller;

import com.examly.springapp.model.Notification;
import com.examly.springapp.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService service;

    @PostMapping
    public ResponseEntity<Notification> create(@RequestBody Notification notification) {
        return ResponseEntity.ok(service.save(notification));
    }

    @GetMapping
    public ResponseEntity<List<Notification>> getAll() {
        return ResponseEntity.ok(service.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        Optional<Notification> n = service.findById(id);
        if (n.isEmpty()) {
            Map<String, String> map = new HashMap<>();
            map.put("message", "Notification not found");
            return ResponseEntity.status(404).body(map);
        }
        return ResponseEntity.ok(n.get());
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<?> markAsRead(@PathVariable Long id) {
        Notification updated = service.markAsRead(id);
        if (updated == null) {
            Map<String, String> map = new HashMap<>();
            map.put("message", "Notification not found");
            return ResponseEntity.status(404).body(map);
        }
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Optional<Notification> n = service.findById(id);
        if (n.isEmpty()) {
            Map<String, String> map = new HashMap<>();
            map.put("message", "Notification not found");
            return ResponseEntity.status(404).body(map);
        }
        service.delete(id);
        Map<String, String> map = new HashMap<>();
        map.put("message", "Notification deleted successfully");
        return ResponseEntity.ok(map);
    }
}

