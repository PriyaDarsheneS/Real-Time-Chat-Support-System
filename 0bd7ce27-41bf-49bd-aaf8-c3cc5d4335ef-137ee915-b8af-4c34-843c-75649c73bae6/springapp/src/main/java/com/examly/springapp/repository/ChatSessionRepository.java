package com.examly.springapp.repository;

import com.examly.springapp.model.ChatSession;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatSessionRepository
        extends JpaRepository<ChatSession, Long> {

}