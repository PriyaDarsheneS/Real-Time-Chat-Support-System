package com.examly.springapp.config;

import com.examly.springapp.model.AgentAvailability;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final AgentAvailabilityRepository agentAvailabilityRepository;
    private final ChatSessionRepository chatSessionRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final SessionQueueRepository sessionQueueRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final ChatAnalyticsRepository chatAnalyticsRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            AgentAvailabilityRepository agentAvailabilityRepository,
            ChatSessionRepository chatSessionRepository,
            ChatMessageRepository chatMessageRepository,
            SessionQueueRepository sessionQueueRepository,
            NotificationRepository notificationRepository,
            AuditLogRepository auditLogRepository,
            ChatAnalyticsRepository chatAnalyticsRepository,
            CustomerProfileRepository customerProfileRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.agentAvailabilityRepository = agentAvailabilityRepository;
        this.chatSessionRepository = chatSessionRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.sessionQueueRepository = sessionQueueRepository;
        this.notificationRepository = notificationRepository;
        this.auditLogRepository = auditLogRepository;
        this.chatAnalyticsRepository = chatAnalyticsRepository;
        this.customerProfileRepository = customerProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        try {
            logger.info("Initializing system user accounts...");

            // 1. Admin Account
            seedUser("admin", "admin@chatsupport.com", "admin123", "ADMIN", "Administration");

            // 2. Support Agent Account 1: agent_sarah (Customer Support & Billing)
            seedUser("agent_sarah", "agent.sarah@chatsupport.com", "password123", "AGENT", "Customer Support");
            seedAgentAvailability("agent_sarah", "AVAILABLE", "Customer Support, Billing", "English, Spanish");

            // 3. Support Agent Account 2: agent_alex (Technical Support & Escalations)
            seedUser("agent_alex", "agent.alex@chatsupport.com", "password123", "AGENT", "Technical Support");
            seedAgentAvailability("agent_alex", "AVAILABLE", "Technical Support, Integrations", "English, French");

            // 4. Customer Account: customer
            seedUser("customer", "customer@chatsupport.com", "customer123", "CUSTOMER", null);

            logger.info("Accounts ready: 'admin' (admin123), 'agent_sarah' (password123), 'agent_alex' (password123), 'customer' (customer123).");
        } catch (Exception e) {
            logger.warn("Data initialization encountered an exception: {}", e.getMessage());
        }
    }

    private User seedUser(String username, String email, String password, String role, String department) {
        User existing = userRepository.findByUsername(username).orElse(null);
        if (existing != null) {
            existing.setEmail(email);
            existing.setPasswordHash(passwordEncoder.encode(password));
            existing.setRole(role);
            existing.setDepartment(department);
            existing.setIsActive(true);
            existing.setStatus("ONLINE");
            return userRepository.save(existing);
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        user.setDepartment(department);
        user.setIsActive(true);
        user.setStatus("ONLINE");
        user.setCreatedDate(LocalDateTime.now());
        user.setLastLogin(LocalDateTime.now());
        return userRepository.save(user);
    }

    private void seedAgentAvailability(String agentId, String status, String skills, String languages) {
        AgentAvailability avail = agentAvailabilityRepository.findByAgentId(agentId).orElse(new AgentAvailability());
        avail.setAgentId(agentId);
        avail.setStatus(status);
        avail.setSkills(skills);
        avail.setLanguages(languages);
        avail.setMaxConcurrentChats(5);
        avail.setCurrentChatCount(0);
        avail.setLastStatusUpdate(LocalDateTime.now());
        agentAvailabilityRepository.save(avail);
    }
}
