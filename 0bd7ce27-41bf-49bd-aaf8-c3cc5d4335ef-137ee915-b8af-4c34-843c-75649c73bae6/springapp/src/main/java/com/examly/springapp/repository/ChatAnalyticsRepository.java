package com.examly.springapp.repository;

import com.examly.springapp.model.ChatAnalytics;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatAnalyticsRepository extends JpaRepository<ChatAnalytics, Long> {
    
}
