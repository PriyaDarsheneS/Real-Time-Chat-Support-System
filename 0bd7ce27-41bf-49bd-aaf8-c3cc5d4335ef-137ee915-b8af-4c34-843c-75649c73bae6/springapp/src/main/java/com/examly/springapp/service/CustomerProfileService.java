package com.examly.springapp.service;

import com.examly.springapp.model.CustomerProfile;
import com.examly.springapp.repository.CustomerProfileRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerProfileService {

    private final CustomerProfileRepository repository;

    public CustomerProfileService(CustomerProfileRepository repository) {
        this.repository = repository;
    }

    public CustomerProfile save(CustomerProfile profile) {
        return repository.save(profile);
    }

    public List<CustomerProfile> findAll() {
        return repository.findAll();
    }
}
