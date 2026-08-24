package com.examly.springapp.service;

import com.examly.springapp.model.AuditLog;
import com.examly.springapp.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class AuditLogService {

    private final AuditLogRepository repository;

    public AuditLogService(AuditLogRepository repository) {
        this.repository = repository;
    }

    public AuditLog save(AuditLog auditLog) {
        if (auditLog.getTimestamp() == null) {
            auditLog.setTimestamp(LocalDateTime.now());
        }
        if (auditLog.getLogId() == null || auditLog.getLogId().isBlank()) {
            auditLog.setLogId("LOG_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        return repository.save(auditLog);
    }

    public List<AuditLog> findAll() {
        return repository.findAll();
    }
}

