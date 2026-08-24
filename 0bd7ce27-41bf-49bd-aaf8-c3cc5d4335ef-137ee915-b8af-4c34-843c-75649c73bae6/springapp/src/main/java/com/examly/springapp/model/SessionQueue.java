package com.examly.springapp.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "SessionQueue")
public class SessionQueue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "queueId")
    private Long queueId;

    @Column(name = "customerId", nullable = false, length = 50)
    private String customerId;

    @Column(name = "queueTime")
    private LocalDateTime queueTime;

    @Column(name = "priority", columnDefinition = "ENUM('LOW','NORMAL','HIGH','URGENT') default 'NORMAL'")
    private String priority = "NORMAL";

    @Column(name = "estimatedWaitTime")
    private Integer estimatedWaitTime = 0;

    @Column(name = "status", columnDefinition = "ENUM('WAITING','ASSIGNED','CANCELLED') default 'WAITING'")
    private String status = "WAITING";

    @Column(name = "issue_category", length = 100)
    private String issueCategory;

    @Column(name = "initial_message", columnDefinition = "TEXT")
    private String initialMessage;

    public SessionQueue() {
    }

    @PrePersist
    protected void onCreate() {
        if (queueTime == null) {
            queueTime = LocalDateTime.now();
        }
        if (priority == null || priority.isBlank()) {
            priority = "NORMAL";
        }
        if (estimatedWaitTime == null) {
            estimatedWaitTime = 0;
        }
        if (status == null || status.isBlank()) {
            status = "WAITING";
        }
    }

    public Long getQueueId() {
        return queueId;
    }

    public void setQueueId(Long queueId) {
        this.queueId = queueId;
    }

    public String getCustomerId() {
        return customerId;
    }

    public void setCustomerId(String customerId) {
        this.customerId = customerId;
    }

    public LocalDateTime getQueueTime() {
        return queueTime;
    }

    public void setQueueTime(LocalDateTime queueTime) {
        this.queueTime = queueTime;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public Integer getEstimatedWaitTime() {
        return estimatedWaitTime;
    }

    public void setEstimatedWaitTime(Integer estimatedWaitTime) {
        this.estimatedWaitTime = estimatedWaitTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getIssueCategory() {
        return issueCategory;
    }

    public void setIssueCategory(String issueCategory) {
        this.issueCategory = issueCategory;
    }

    public String getInitialMessage() {
        return initialMessage;
    }

    public void setInitialMessage(String initialMessage) {
        this.initialMessage = initialMessage;
    }
}
