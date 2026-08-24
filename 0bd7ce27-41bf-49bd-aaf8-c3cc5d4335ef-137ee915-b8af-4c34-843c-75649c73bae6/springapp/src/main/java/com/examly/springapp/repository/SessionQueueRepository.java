package com.examly.springapp.repository;

import com.examly.springapp.model.SessionQueue;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SessionQueueRepository extends JpaRepository<SessionQueue, Long> {
}
