package com.examly.springapp.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ChatMessages")
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "messageId")
    private Long messageId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private ChatSession chatSession;

    @Column(name = "senderId", nullable = false, length = 50)
    private String senderId;

    @Column(name = "receiverId", nullable = false, length = 50)
    private String receiverId;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "timestamp")
    private LocalDateTime timestamp;

    @Column(name = "isRead")
    private Boolean isRead = false;

    @Column(name = "messageType", columnDefinition = "ENUM('TEXT','FILE','IMAGE','SYSTEM') default 'TEXT'")
    private String messageType = "TEXT";

    @Column(name = "edited")
    private Boolean edited = false;

    @Column(name = "edited_timestamp")
    private LocalDateTime editedTimestamp;

    @Column(name = "delivery_status", columnDefinition = "ENUM('SENT','DELIVERED','READ','FAILED') default 'SENT'")
    private String deliveryStatus = "SENT";

    public ChatMessage() {
    }

    @PrePersist
    protected void onCreate() {
        if (timestamp == null) {
            timestamp = LocalDateTime.now();
        }
        if (isRead == null) {
            isRead = false;
        }
        if (messageType == null || messageType.isBlank()) {
            messageType = "TEXT";
        }
        if (edited == null) {
            edited = false;
        }
        if (deliveryStatus == null || deliveryStatus.isBlank()) {
            deliveryStatus = "SENT";
        }
    }

    public Long getMessageId() {
        return messageId;
    }

    public void setMessageId(Long messageId) {
        this.messageId = messageId;
    }

    public Long getId() {
        return messageId;
    }

    public void setId(Long id) {
        this.messageId = id;
    }

    public ChatSession getChatSession() {
        return chatSession;
    }

    public void setChatSession(ChatSession chatSession) {
        this.chatSession = chatSession;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("sessionId")
    public Long getSessionId() {
        return chatSession != null ? chatSession.getSessionId() : null;
    }

    public void setSessionId(Long sessionId) {
        if (this.chatSession == null && sessionId != null) {
            this.chatSession = new ChatSession();
            this.chatSession.setSessionId(sessionId);
        } else if (this.chatSession != null) {
            this.chatSession.setSessionId(sessionId);
        }
    }

    public String getSenderId() {
        return senderId;
    }

    public void setSenderId(String senderId) {
        this.senderId = senderId;
    }

    public String getReceiverId() {
        return receiverId;
    }

    public void setReceiverId(String receiverId) {
        this.receiverId = receiverId;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("isRead")
    public Boolean getIsRead() {
        return isRead;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("isRead")
    public void setIsRead(Boolean isRead) {
        this.isRead = isRead;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("read")
    public Boolean isReadStatus() {
        return isRead;
    }

    public String getMessageType() {
        return messageType;
    }

    public void setMessageType(String messageType) {
        this.messageType = messageType;
    }

    public Boolean getEdited() {
        return edited;
    }

    public void setEdited(Boolean edited) {
        this.edited = edited;
    }

    public LocalDateTime getEditedTimestamp() {
        return editedTimestamp;
    }

    public void setEditedTimestamp(LocalDateTime editedTimestamp) {
        this.editedTimestamp = editedTimestamp;
    }

    public String getDeliveryStatus() {
        return deliveryStatus;
    }

    public void setDeliveryStatus(String deliveryStatus) {
        this.deliveryStatus = deliveryStatus;
    }
}