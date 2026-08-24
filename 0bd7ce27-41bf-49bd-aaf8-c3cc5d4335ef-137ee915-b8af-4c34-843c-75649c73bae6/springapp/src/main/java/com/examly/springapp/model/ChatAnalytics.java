package com.examly.springapp.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table (name = "ChatAnalytics")
public class ChatAnalytics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "analyticsId")
    private Long analyticsId;

    @Column(name = "sessionId")
    private Long sessionId;

    @Column(name = "agentId", length = 50)
    private String agentId;

    @Column(name = "responseTime")
    private Integer responseTime = 0;

    @Column(name = "resolutionTime")
    private Integer resolutionTime = 0;

    @Column(name = "messageCount")
    private Integer messageCount = 0;

    @Column(name = "satisfactionRating")
    private Integer satisfactionRating;

    @Column(name = "firstResponseTime")
    private Integer firstResponseTime;

    @Column(name = "transferCount")
    private Integer transferCount = 0;

    @Column(name = "escalated")
    private Boolean escalated = false;

    @Column(name = "created_date")
    private LocalDateTime createdDate;

    public ChatAnalytics() {
    }

    @PrePersist
    protected void onCreate() {
        if (createdDate == null) {
            createdDate = LocalDateTime.now();
        }
        if (responseTime == null) {
            responseTime = 0;
        }
        if (resolutionTime == null) {
            resolutionTime = 0;
        }
        if (messageCount == null) {
            messageCount = 0;
        }
        if (transferCount == null) {
            transferCount = 0;
        }
        if (escalated == null) {
            escalated = false;
        }
    }

    public Long getAnalyticsId() {
        return analyticsId;
    }

    public void setAnalyticsId(Long analyticsId) {
        this.analyticsId = analyticsId;
    }

    public Long getSessionId() {
        return sessionId;
    }

    public void setSessionId(Long sessionId) {
        this.sessionId = sessionId;
    }

    public String getAgentId() {
        return agentId;
    }

    public void setAgentId(String agentId) {
        this.agentId = agentId;
    }

    public Integer getResponseTime() {
        return responseTime;
    }

    public void setResponseTime(Integer responseTime) {
        this.responseTime = responseTime;
    }

    public Integer getResolutionTime() {
        return resolutionTime;
    }

    public void setResolutionTime(Integer resolutionTime) {
        this.resolutionTime = resolutionTime;
    }

    public Integer getMessageCount() {
        return messageCount;
    }

    public void setMessageCount(Integer messageCount) {
        this.messageCount = messageCount;
    }

    public Integer getSatisfactionRating() {
        return satisfactionRating;
    }

    public void setSatisfactionRating(Integer satisfactionRating) {
        this.satisfactionRating = satisfactionRating;
    }

    public Integer getFirstResponseTime() {
        return firstResponseTime;
    }

    public void setFirstResponseTime(Integer firstResponseTime) {
        this.firstResponseTime = firstResponseTime;
    }

    public Integer getTransferCount() {
        return transferCount;
    }

    public void setTransferCount(Integer transferCount) {
        this.transferCount = transferCount;
    }

    public Boolean getEscalated() {
        return escalated;
    }

    public void setEscalated(Boolean escalated) {
        this.escalated = escalated;
    }

    public LocalDateTime getCreatedDate() {
        return createdDate;
    }

    public void setCreatedDate(LocalDateTime createdDate) {
        this.createdDate = createdDate;
    }
}
