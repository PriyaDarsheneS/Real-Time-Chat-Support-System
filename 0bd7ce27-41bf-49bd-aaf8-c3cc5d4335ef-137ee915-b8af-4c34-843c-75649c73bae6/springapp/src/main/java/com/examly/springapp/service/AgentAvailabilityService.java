package com.examly.springapp.service;

import com.examly.springapp.model.AgentAvailability;
import com.examly.springapp.repository.AgentAvailabilityRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class AgentAvailabilityService {

    private final AgentAvailabilityRepository repository;

    public AgentAvailabilityService(AgentAvailabilityRepository repository) {
        this.repository = repository;
    }

    public AgentAvailability save(AgentAvailability availability) {
        if (availability.getAgentId() != null) {
            Optional<AgentAvailability> existing = repository.findByAgentId(availability.getAgentId());
            if (existing.isPresent()) {
                AgentAvailability toUpdate = existing.get();
                if (availability.getStatus() != null) toUpdate.setStatus(availability.getStatus());
                if (availability.getMaxConcurrentChats() != null) toUpdate.setMaxConcurrentChats(availability.getMaxConcurrentChats());
                if (availability.getCurrentChatCount() != null) toUpdate.setCurrentChatCount(availability.getCurrentChatCount());
                if (availability.getShiftStart() != null) toUpdate.setShiftStart(availability.getShiftStart());
                if (availability.getShiftEnd() != null) toUpdate.setShiftEnd(availability.getShiftEnd());
                if (availability.getSkills() != null) toUpdate.setSkills(availability.getSkills());
                if (availability.getLanguages() != null) toUpdate.setLanguages(availability.getLanguages());
                toUpdate.setLastStatusUpdate(LocalDateTime.now());
                return repository.save(toUpdate);
            }
        }
        if (availability.getLastStatusUpdate() == null) {
            availability.setLastStatusUpdate(LocalDateTime.now());
        }
        return repository.save(availability);
    }

    public List<AgentAvailability> findAll() {
        return repository.findAll();
    }

    public Optional<AgentAvailability> findByAgentId(String agentId) {
        return repository.findByAgentId(agentId);
    }

    public Optional<AgentAvailability> findById(Long id) {
        return repository.findById(id);
    }
}

