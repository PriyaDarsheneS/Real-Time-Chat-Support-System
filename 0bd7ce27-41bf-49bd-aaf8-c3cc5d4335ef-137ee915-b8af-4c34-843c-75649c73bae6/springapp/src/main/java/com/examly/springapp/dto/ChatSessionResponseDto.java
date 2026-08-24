package com.examly.springapp.dto;
import java.util.List;
import java.time.LocalDateTime;
public class ChatSessionResponseDto {
    private Long sessionId;
    private String customerId;
    private String agentId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String status;
    private Integer satisfactionRating;
    private String feedbackComments;
    private String priority;
    private String tags;
    private LocalDateTime createdDate;
    private LocalDateTime lastUpdated;
    private List<ChatMessageResponseDto> chatMessages;

    public Long getSessionId() {
        return sessionId;
    }
    public void setSessionId(Long sessionId) {
        this.sessionId = sessionId;
    }
    public String getCustomerId() {
        return customerId;
    }
    public void setCustomerId(String customerId) {
        this.customerId = customerId;
    }
    public String getAgentId() {
        return agentId;
    }
    public void setAgentId(String agentId) {
        this.agentId = agentId;
    }
    public LocalDateTime getStartTime() {
        return startTime;
    }
    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }
    public LocalDateTime getEndTime() {
        return endTime;
    }
    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }
    public String getStatus() {
        return status;
    }
    public void setStatus(String status) {
        this.status = status;
    }
    public Integer getSatisfactionRating() {
        return satisfactionRating;
    }
    public void setSatisfactionRating(Integer satisfactionRating) {
        this.satisfactionRating = satisfactionRating;
    }
    public String getFeedbackComments() {
        return feedbackComments;
    }
    public void setFeedbackComments(String feedbackComments) {
        this.feedbackComments = feedbackComments;
    }
    public String getPriority() {
        return priority;
    }
    public void setPriority(String priority) {
        this.priority = priority;
    }
    public String getTags() {
        return tags;
    }
    public void setTags(String tags) {
        this.tags = tags;
    }
    public LocalDateTime getCreatedDate() {
        return createdDate;
    }
    public void setCreatedDate(LocalDateTime createdDate) {
        this.createdDate = createdDate;
    }
    public LocalDateTime getLastUpdated() {
        return lastUpdated;
    }
    public void setLastUpdated(LocalDateTime lastUpdated) {
        this.lastUpdated = lastUpdated;
    }public List<ChatMessageResponseDto> getChatMessages() {
        return chatMessages;
    }
    public void setChatMessages(List<ChatMessageResponseDto> chatMessages) {
        this.chatMessages = chatMessages;
    }
}

