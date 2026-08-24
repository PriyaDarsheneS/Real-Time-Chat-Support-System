package com.examly.springapp.repository;

import com.examly.springapp.model.AgentAvailability;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AgentAvailabilityRepository extends JpaRepository<AgentAvailability, Long> {
    Optional<AgentAvailability> findByAgentId(String agentId);
}

