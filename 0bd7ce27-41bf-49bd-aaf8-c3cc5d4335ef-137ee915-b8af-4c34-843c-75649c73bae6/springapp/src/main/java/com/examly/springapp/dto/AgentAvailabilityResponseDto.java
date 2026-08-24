package com.examly.springapp.dto;

import java.time.LocalDateTime;
import java.time.LocalTime;

public class AgentAvailabilityResponseDto {

    private Long availabilityId;
    private String agentId;
    private String status;
    private Integer maxConcurrentChats;
    private Integer currentChatCount;
    private LocalDateTime lastStatusUpdate;
    private LocalTime shiftStart;
    private LocalTime shiftEnd;
    private String skills;
    private String languages;

    public AgentAvailabilityResponseDto() {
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
