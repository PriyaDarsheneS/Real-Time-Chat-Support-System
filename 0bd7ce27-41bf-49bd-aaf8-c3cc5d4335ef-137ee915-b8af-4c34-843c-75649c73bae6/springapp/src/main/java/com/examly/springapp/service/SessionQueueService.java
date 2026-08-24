package com.examly.springapp.service;

import com.examly.springapp.model.SessionQueue;
import com.examly.springapp.repository.SessionQueueRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SessionQueueService {

    private final SessionQueueRepository repository;

    public SessionQueueService(SessionQueueRepository repository) {
        this.repository = repository;
    }

    public SessionQueue save(SessionQueue queueItem) {
        return repository.save(queueItem);
    }

    public List<SessionQueue> findAll() {
        return repository.findAll();
    }

    public Optional<SessionQueue> findById(Long id) {
        return repository.findById(id);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}

