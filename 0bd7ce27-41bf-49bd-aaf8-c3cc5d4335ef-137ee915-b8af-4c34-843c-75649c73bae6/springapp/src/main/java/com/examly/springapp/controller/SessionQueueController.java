package com.examly.springapp.controller;

import com.examly.springapp.model.SessionQueue;
import com.examly.springapp.service.SessionQueueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/queue")
public class SessionQueueController {

    @Autowired
    private SessionQueueService service;

    @PostMapping
    public ResponseEntity<SessionQueue> create(@RequestBody SessionQueue queueItem) {
        return ResponseEntity.ok(service.save(queueItem));
    }

    @GetMapping
    public ResponseEntity<List<SessionQueue>> getAll() {
        return ResponseEntity.ok(service.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        Optional<SessionQueue> item = service.findById(id);
        if (item.isEmpty()) {
            Map<String, String> map = new HashMap<>();
            map.put("message", "Queue item not found");
            return ResponseEntity.status(404).body(map);
        }
        return ResponseEntity.ok(item.get());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> statusBody) {
        Optional<SessionQueue> item = service.findById(id);
        if (item.isEmpty()) {
            Map<String, String> map = new HashMap<>();
            map.put("message", "Queue item not found");
            return ResponseEntity.status(404).body(map);
        }
        SessionQueue queue = item.get();
        String newStatus = statusBody.getOrDefault("status", "ASSIGNED");
        queue.setStatus(newStatus);
        return ResponseEntity.ok(service.save(queue));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Optional<SessionQueue> item = service.findById(id);
        if (item.isEmpty()) {
            Map<String, String> map = new HashMap<>();
            map.put("message", "Queue item not found");
            return ResponseEntity.status(404).body(map);
        }
        service.delete(id);
        Map<String, String> map = new HashMap<>();
        map.put("message", "Queue item deleted successfully");
        return ResponseEntity.ok(map);
    }
}

