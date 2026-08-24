package com.examly.springapp.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CustomerProfileResponseDto {

    private Long profileId;
    private String customerId;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String preferences;
    private String accountType;
    private LocalDateTime registrationDate;
    private LocalDateTime lastInteraction;
    private Integer totalSessions;
    private BigDecimal averageSatisfaction;

    public CustomerProfileResponseDto() {
    }

    public Long getProfileId() {
        return profileId;
    }

    public void setProfileId(Long profileId) {
        this.profileId = profileId;
    }

    public String getCustomerId() {
        return customerId;
    }

    public void setCustomerId(String customerId) {
        this.customerId = customerId;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getPreferences() {
        return preferences;
    }

    public void setPreferences(String preferences) {
        this.preferences = preferences;
    }

    public String getAccountType() {
        return accountType;
    }

    public void setAccountType(String accountType) {
        this.accountType = accountType;
    }

    public LocalDateTime getRegistrationDate() {
        return registrationDate;
    }

    public void setRegistrationDate(LocalDateTime registrationDate) {
        this.registrationDate = registrationDate;
    }

    public LocalDateTime getLastInteraction() {
        return lastInteraction;
    }

    public void setLastInteraction(LocalDateTime lastInteraction) {
        this.lastInteraction = lastInteraction;
    }

    public Integer getTotalSessions() {
        return totalSessions;
    }

    public void setTotalSessions(Integer totalSessions) {
        this.totalSessions = totalSessions;
    }

    public BigDecimal getAverageSatisfaction() {
        return averageSatisfaction;
    }

    public void setAverageSatisfaction(BigDecimal averageSatisfaction) {
        this.averageSatisfaction = averageSatisfaction;
    }
}
