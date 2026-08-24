# ⚡ OmniChannel Real-Time Chat Support System

An enterprise-grade, real-time customer engagement and support operations platform built with **Spring Boot 3 (Java 17)**, **React 18**, **Spring Security with JWT**, and **MySQL 8**.

---

## 📑 Table of Contents
1. [System Architecture](#-system-architecture)
2. [Role-Based Portals & Capabilities](#-role-based-portals--capabilities)
   - [Customer Portal](#1--customer-portal)
   - [Support Specialist / Agent Workspace](#2--support-specialist--agent-workspace)
   - [Administrator & Operations Console](#3--administrator--operations-console)
3. [Database Schema & Entity Mapping](#-database-schema--entity-mapping)
4. [Security & Authentication Architecture](#-security--authentication-architecture)
5. [Default System Credentials](#-default-system-credentials)
6. [API Endpoints Reference](#-api-endpoints-reference)
7. [Installation & Deployment Guide](#-installation--deployment-guide)

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Client Layer
        CP[👤 Customer Portal<br>Choose Specialists / Queue / Chat]
        AW[🎧 Agent Workspace<br>Queue Claiming / Active Chats / Status]
        AC[🛡️ Admin Console<br>Analytics / Transcripts / Roster / Audit]
    end

    subgraph Security & API Gateway
        JWT[🔐 Spring Security 6 + JWT Filter<br>Bearer Token Interceptor & RBAC]
    end

    subgraph Spring Boot 3 Backend
        SC[💬 ChatSession Controller & Service]
        MC[✉️ ChatMessage Controller & Service]
        QC[⏳ SessionQueue Controller & Service]
        ACtrl[🕒 AgentAvailability Controller & Service]
        NC[🔔 Notification Controller & Service]
        AUC[📜 AuditLog Controller & Service]
        ANC[📊 ChatAnalytics Controller & Service]
        UC[👥 User Controller & Service]
    end

    subgraph Data Persistence
        DB[(🗄️ MySQL 8 Database<br>JPA / Hibernate ORM)]
    end

    CP -->|REST + Bearer JWT| JWT
    AW -->|REST + Bearer JWT| JWT
    AC -->|REST + Bearer JWT| JWT

    JWT --> SC
    JWT --> MC
    JWT --> QC
    JWT --> ACtrl
    JWT --> NC
    JWT --> AUC
    JWT --> ANC
    JWT --> UC

    SC & MC & QC & ACtrl & NC & AUC & ANC & UC --> DB
```

---

## 👥 Role-Based Portals & Capabilities

### 1. 👤 Customer Portal
* **Support Specialist Selection Modal**:
  - Customers can review all online support specialists (`agent_sarah`, `agent_alex`) with real-time status badges (`🟢 AVAILABLE`, `🟡 BUSY`, `🟠 BREAK`, `⚫ OFFLINE`).
  - View agent specializations (e.g., *Billing & Payments*, *Technical Support & Integrations*) and current chat loads (`0/5`).
* **Instant Live Chat**:
  - Direct connection to the chosen available agent with automatic session generation.
  - Option to send an initial query topic and message upon connection.
* **Automated Inbound Queue Fallback**:
  - If a requested specialist or all agents are busy or away, the customer's request is placed into the **Live Inbound Queue** with ticket tracking (`#TicketID`).
* **Message Receipts & Read Status**:
  - Real-time double checks (`✓ Sent`, `✓✓ Read`) indicating whether the specialist has viewed the message.
* **Past Transcripts & Conversation History**:
  - Inspect read-only transcripts of all historical closed sessions.
* **Notification Center**:
  - Receive system alerts, session updates, and broadcast messages.

---

### 2. 🎧 Support Specialist / Agent Workspace
* **Dynamic Availability Toggle**:
  - One-click shift status controls: `AVAILABLE` (Ready for chats), `BUSY` (At capacity), `BREAK` (Temporary away), and `OFFLINE`.
  - Toast confirmation alerts for status switches.
* **Live Inbound Queue Manager**:
  - View real-time waiting customer inquiries with priority badges and wait timers.
  - One-click **"Claim / Accept Ticket"** to instantly bridge the customer into an active session.
* **Live Multi-Chat Workspace**:
  - Communicate with multiple customers concurrently with clean session switching.
  - Live session telemetry bar showing active session ID, total message counts, and read receipts.
* **Resolution Workflow**:
  - Mark conversations as `RESOLVED` / `CLOSED` when support is complete.

---

### 3. 🛡️ Administrator & Operations Console
* **Executive Analytics & KPI Dashboard**:
  - Real-time performance metrics: Total volume, Resolution Rate (%), Average Response Duration, and Customer Satisfaction (CSAT).
* **Live Queue Oversight & Dispatch**:
  - Monitor all pending queue items across departments and assign tickets to available specialists.
* **Session Transcripts & Compliance Inspector**:
  - Search, filter, and inspect full chronological transcripts of all live and past customer-agent conversations in read-only mode.
* **Agent Roster & Capacity Tracking**:
  - Monitor active agent counts, shift schedules, skill tags, languages, and concurrent chat limits.
* **User Management**:
  - Manage accounts, credentials, and roles (`ADMIN`, `AGENT`, `CUSTOMER`).
* **Security & Audit Logs Trail**:
  - Immutable audit logs recording every action (logins, session closes, queue claims, user updates) with user IDs, IP addresses, status, and timestamps.
* **System Broadcast Dispatcher**:
  - Dispatch announcements and emergency alerts to all users or specific roles.

---

## 🗄️ Database Schema & Entity Mapping

```mermaid
erDiagram
    USERS ||--o{ CHAT_SESSIONS : "participates as customer/agent"
    USERS ||--o{ CHAT_MESSAGES : "sends/receives"
    USERS ||--o| AGENT_AVAILABILITY : "has availability profile"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ AUDIT_LOGS : "triggers"
    USERS ||--o| CUSTOMER_PROFILES : "has customer profile"
    CHAT_SESSIONS ||--|{ CHAT_MESSAGES : "contains"
    CHAT_SESSIONS ||--o| CHAT_ANALYTICS : "generates"
    USERS ||--o{ SESSION_QUEUE : "requests queue item"

    USERS {
        bigint user_id PK
        varchar username
        varchar email
        varchar password_hash
        enum role "CUSTOMER, AGENT, SUPERVISOR, ADMIN"
        varchar department
        enum status "ONLINE, OFFLINE, BUSY, AWAY"
        boolean is_active
        datetime last_login
        datetime created_date
    }

    AGENT_AVAILABILITY {
        bigint availability_id PK
        varchar agent_id UK
        varchar status "AVAILABLE, BUSY, BREAK, OFFLINE"
        varchar skills
        varchar languages
        int max_concurrent_chats
        int current_chat_count
        time shift_start
        time shift_end
        datetime last_status_update
    }

    CHAT_SESSIONS {
        bigint session_id PK
        varchar customer_id
        varchar agent_id
        enum status "ACTIVE, CONNECTED, CLOSED"
        enum priority "LOW, NORMAL, HIGH, URGENT"
        varchar tags
        datetime start_time
        datetime end_time
        datetime created_date
    }

    CHAT_MESSAGES {
        bigint message_id PK
        bigint session_id FK
        varchar sender_id
        varchar receiver_id
        text content
        varchar message_type "TEXT, IMAGE, FILE, SYSTEM"
        boolean is_read
        varchar delivery_status "SENT, DELIVERED, READ"
        datetime timestamp
    }

    SESSION_QUEUE {
        bigint queue_id PK
        varchar customer_id
        varchar issue_category
        text initial_message
        enum status "WAITING, ASSIGNED, CANCELLED"
        enum priority "LOW, NORMAL, HIGH, URGENT"
        int estimated_wait_time
        datetime created_date
    }

    NOTIFICATIONS {
        bigint notification_id PK
        varchar user_id
        varchar sender_id
        varchar title
        text message
        varchar type "INFO, ALERT, SESSION_INVITE, SYSTEM"
        int priority
        boolean is_read
        datetime created_date
    }

    AUDIT_LOGS {
        bigint log_id PK
        varchar user_id
        varchar action
        varchar resource
        varchar resource_id
        varchar ip_address
        varchar status "SUCCESS, FAILURE"
        text details
        datetime timestamp
    }

    CHAT_ANALYTICS {
        bigint analytics_id PK
        bigint session_id FK
        varchar agent_id
        int duration_seconds
        int message_count
        double satisfaction_rating
        varchar resolution_status
        datetime timestamp
    }

    CUSTOMER_PROFILES {
        bigint profile_id PK
        varchar user_id UK
        varchar phone_number
        varchar company_name
        varchar tier
        varchar preferred_channel
    }
```

---

## 🔒 Security & Authentication Architecture

1. **Password Hashing**:
   - Implements `BCryptPasswordEncoder` (strength 10/12) ensuring plain text passwords are never stored in the database.
2. **Stateless JWT (JSON Web Tokens)**:
   - Uses `io.jsonwebtoken` (JJWT 0.11.5) with HMAC-SHA256 digital signatures.
   - Client sends tokens in standard `Authorization: Bearer <token>` HTTP headers.
3. **Per-Request Security Filter**:
   - `JwtAuthenticationFilter` validates token signature, expiration, and resolves user details before dispatching to controllers.
4. **Role-Based Access Control (RBAC)**:
   - Configured via Spring Security's `SecurityFilterChain`:
     - Public endpoints: `/auth/**`, Swagger UI `/swagger-ui/**`, `/v3/api-docs/**`.
     - Authenticated endpoints: `/api/**` requires valid JWT token and matching role permissions.
5. **Security Audit Logging**:
   - Sensitive user operations, authentication attempts, status changes, and queue interactions automatically create immutable audit trails in `audit_logs`.

---

## 🔑 Default System Credentials

| Role | Username | Password | Specialization / Permissions |
| :--- | :--- | :--- | :--- |
| 🛡️ **Admin** | `admin` | `admin123` | System oversight, Analytics, Roster, Transcripts, Audit Logs |
| 🎧 **Agent 1** | `agent_sarah` | `password123` | Customer Support, Billing Specialist (`AVAILABLE`) |
| 🎧 **Agent 2** | `agent_alex` | `password123` | Technical Support, Integrations Specialist (`AVAILABLE`) |
| 👤 **Customer** | `customer` | `customer123` | Live Inquiries, Specialist Selection, Chat History |

---

## 📡 API Endpoints Reference

### 🔐 Authentication (`/auth`)
* `POST /auth/login` - Authenticate credentials and generate JWT token.
* `POST /auth/register` - Register a new customer or agent account.

### 💬 Chat Sessions (`/api/sessions`)
* `GET /api/sessions` - Retrieve all sessions.
* `GET /api/sessions/{id}` - Retrieve session by ID.
* `POST /api/sessions` - Create a new live chat session.
* `PUT /api/sessions/{id}/close` - Close and resolve a session.
* `DELETE /api/sessions/{id}` - Delete session record.

### ✉️ Chat Messages (`/api/messages`)
* `POST /api/messages` - Send a message.
* `GET /api/messages/session/{sessionId}` - Retrieve full transcript messages for a session.
* `PUT /api/messages/{id}/read` - Mark specific message as read.
* `PUT /api/messages/session/{sessionId}/read` - Mark all session messages as read.

### ⏳ Session Queue (`/api/queue`)
* `GET /api/queue` - Retrieve all waiting/assigned queue items.
* `POST /api/queue` - Submit inquiry to the live inbound queue.
* `PUT /api/queue/{id}/status` - Update ticket status (e.g. `ASSIGNED`, `CANCELLED`).
* `DELETE /api/queue/{id}` - Remove item from queue.

### 🕒 Agent Availability (`/api/availability`)
* `GET /api/availability` - Retrieve all agent availability profiles.
* `GET /api/availability/{agentId}` - Retrieve single agent status and capacity.
* `PUT /api/availability/agent/{agentId}/status` - Direct status update (`AVAILABLE`, `BUSY`, `BREAK`, `OFFLINE`).

### 🔔 Notifications (`/api/notifications`)
* `GET /api/notifications` - Retrieve all notifications.
* `POST /api/notifications` - Create and dispatch notification.
* `PUT /api/notifications/{id}/read` - Mark notification as read.

### 📊 Analytics & Audit (`/api/analytics`, `/api/audit`)
* `GET /api/analytics/summary` - Aggregate system KPIs and metrics.
* `GET /api/audit` - Retrieve system security audit log trail.

---

## 🚀 Installation & Deployment Guide

### Prerequisites
* Java JDK 17+
* Maven 3.8+
* Node.js 18+ & npm
* MySQL Server 8.0+

---

### 1. Backend Setup (Spring Boot)
1. Configure your database in `springapp/src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/chat_support_db?createDatabaseIfNotExist=true
   spring.datasource.username=root
   spring.datasource.password=your_mysql_password
   spring.jpa.hibernate.ddl-auto=update
   ```
2. Build and run tests:
   ```powershell
   cd springapp
   mvn clean test
   mvn spring-boot:run
   ```
   *Backend starts at `http://localhost:8080` (Swagger UI at `http://localhost:8080/swagger-ui/index.html`).*

---

### 2. Frontend Setup (React)
1. Install dependencies and start development server:
   ```powershell
   cd reactapp
   npm install --legacy-peer-deps
   npm start
   ```
   *Frontend starts at `http://localhost:8081`.*

---

### 3. Vercel Cloud Deployment
* **Live Deployment**: 👉 [https://reactapp-five-theta.vercel.app](https://reactapp-five-theta.vercel.app)
* **Environment Variable in Vercel**:
  - `REACT_APP_BACKEND_URL`: `https://your-production-spring-boot-domain.com`

---

## 📄 License
MIT License - Built for OmniChannel Real-Time Enterprise Support.
