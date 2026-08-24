package com.examly.springapp.dto;

import jakarta.validation.constraints.NotBlank;

public class AgentAvailabilityRequestDto {

    @NotBlank(message = "Agent ID is required")
    private String agentId;

    private String status = "OFFLINE";
    private Integer maxConcurrentChats = 5;
    private Integer currentChatCount = 0;
    private String shiftStart;
    private String shiftEnd;
    private String skills;
    private String languages;

    public AgentAvailabilityRequestDto() {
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

    public String getShiftStart() {
        return shiftStart;
    }

    public void setShiftStart(String shiftStart) {
        this.shiftStart = shiftStart;
    }

    public String getShiftEnd() {
        return shiftEnd;
    }

    public void setShiftEnd(String shiftEnd) {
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
