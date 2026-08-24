package com.examly.springapp.service;

import com.examly.springapp.model.ChatAnalytics;
import com.examly.springapp.repository.ChatAnalyticsRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChatAnalyticsService {

    private final ChatAnalyticsRepository repository;

    public ChatAnalyticsService(ChatAnalyticsRepository repository) {
        this.repository = repository;
    }

    public ChatAnalytics save(ChatAnalytics analytics) {
        return repository.save(analytics);
    }

    public List<ChatAnalytics> findAll() {
        return repository.findAll();
    }
}
