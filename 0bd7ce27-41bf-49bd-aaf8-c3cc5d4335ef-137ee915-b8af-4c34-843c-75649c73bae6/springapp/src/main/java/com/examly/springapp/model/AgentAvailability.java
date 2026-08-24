package com.examly.springapp.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "AgentAvailability")
public class AgentAvailability {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "availabilityId")
    private Long availabilityId;

    @Column(name = "agentId", nullable = false, length = 50)
    private String agentId;

    @Column(name = "status", columnDefinition = "ENUM('AVAILABLE','BUSY','OFFLINE','BREAK') default 'OFFLINE'")
    private String status = "OFFLINE";

    @Column(name = "maxConcurrentChats")
    private Integer maxConcurrentChats = 5;

    @Column(name = "currentChatCount")
    private Integer currentChatCount = 0;

    @Column(name = "lastStatusUpdate")
    private LocalDateTime lastStatusUpdate;

    @Column(name = "shift_start")
    private LocalTime shiftStart;

    @Column(name = "shift_end")
    private LocalTime shiftEnd;

    @Column(name = "skills", length = 200)
    private String skills;

    @Column(name = "languages", length = 100)
    private String languages;

    public AgentAvailability() {
    }

    @PrePersist
    protected void onCreate() {
        if (lastStatusUpdate == null) {
            lastStatusUpdate = LocalDateTime.now();
        }
        if (status == null || status.isBlank()) {
            status = "OFFLINE";
        }
        if (maxConcurrentChats == null || maxConcurrentChats <= 0) {
            maxConcurrentChats = 5;
        }
        if (currentChatCount == null || currentChatCount < 0) {
            currentChatCount = 0;
        }
    }

    public Long getAvailabilityId() {
        return availabilityId;
    }

    public void setAvailabilityId(Long availabilityId) {
        this.availabilityId = availabilityId;
    }

    public String getAgentId() {
        return agentId;
    }

    public void setAgentId(String agentId) {
        this.agentId = agentId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getMaxConcurrentChats() {
        return maxConcurrentChats;
    }

    public void setMaxConcurrentChats(Integer maxConcurrentChats) {
        this.maxConcurrentChats = maxConcurrentChats;
    }

    public Integer getCurrentChatCount() {
        return currentChatCount;
    }

    public void setCurrentChatCount(Integer currentChatCount) {
        this.currentChatCount = currentChatCount;
    }

    public LocalDateTime getLastStatusUpdate() {
        return lastStatusUpdate;
    }

    public void setLastStatusUpdate(LocalDateTime lastStatusUpdate) {
        this.lastStatusUpdate = lastStatusUpdate;
    }

    public LocalTime getShiftStart() {
        return shiftStart;
    }

    public void setShiftStart(LocalTime shiftStart) {
        this.shiftStart = shiftStart;
    }

    public LocalTime getShiftEnd() {
        return shiftEnd;
    }

    public void setShiftEnd(LocalTime shiftEnd) {
        this.shiftEnd = shiftEnd;
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public String getLanguages() {
        return languages;
    }

    public void setLanguages(String languages) {
        this.languages = languages;
    }
}
