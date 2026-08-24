package com.examly.springapp.controller;

import com.examly.springapp.model.CustomerProfile;
import com.examly.springapp.service.CustomerProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/profiles")
public class CustomerProfileController {

    @Autowired
    private CustomerProfileService service;

    @PostMapping
    public ResponseEntity<CustomerProfile> create(@RequestBody CustomerProfile profile) {
        return ResponseEntity.ok(service.save(profile));
    }

    @GetMapping
    public ResponseEntity<List<CustomerProfile>> getAll() {
        return ResponseEntity.ok(service.findAll());
    }
}
