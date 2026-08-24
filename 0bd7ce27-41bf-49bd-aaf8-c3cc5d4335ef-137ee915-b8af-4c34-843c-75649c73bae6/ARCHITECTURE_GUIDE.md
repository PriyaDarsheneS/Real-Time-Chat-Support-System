# 🏗️ Architecture Guide - Real-Time Chat Support System

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (React Frontend)                │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐            │
│  │   App.js    │  │ChatWindow.js│  │SessionOver...│            │
│  │  (Routing)  │  │ (Main Chat) │  │ (Dashboard) │            │
│  └──────┬──────┘  └──────┬──────┘  └──────┬───────┘            │
│         │                 │                │                    │
│  ┌──────▼─────────────────▼────────────────▼──────┐            │
│  │        HTTP Client (Fetch API)                  │            │
│  │    (3-second polling for real-time updates)    │            │
│  └──────┬──────────────────────────────────────────┘            │
└─────────┼──────────────────────────────────────────────────────┘
          │
          │ REST API Calls (JSON)
          │ • GET /api/sessions
          │ • POST /api/messages
          │ • GET /api/messages/session/{id}
          │
┌─────────▼──────────────────────────────────────────────────────┐
│             API GATEWAY / Spring Boot (Backend)                │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────┐          │
│  │         Spring Security + JWT Auth              │          │
│  └──────────────────────────────────────────────────┘          │
│                        ▲                                       │
│  ┌─────────────────────┼──────────────────────────┐           │
│  │  Controller Layer   │                          │           │
│  │ ┌──────────────────────────────────────────┐   │           │
│  │ │ ChatSessionController                    │   │           │
│  │ │ ChatMessageController                    │   │           │
│  │ │ UserController                           │   │           │
│  │ │ AvailabilityController                   │   │           │
│  │ └──────────────────────────────────────────┘   │           │
│  └──────────────────┬───────────────────────────┘           │
│  ┌────────────────────▼──────────────────────────┐           │
│  │  Service Layer (Business Logic)                │           │
│  │ ┌──────────────────────────────────────────┐   │           │
│  │ │ ChatSessionService                       │   │           │
│  │ │ ChatMessageService                       │   │           │
│  │ │ UserService                              │   │           │
│  │ │ AgentAvailabilityService                 │   │           │
│  │ │ NotificationService                      │   │           │
│  │ └──────────────────────────────────────────┘   │           │
│  └──────────────────┬───────────────────────────┘           │
│  ┌────────────────────▼──────────────────────────┐           │
│  │  Repository Layer (Data Access)               │           │
│  │ ┌──────────────────────────────────────────┐   │           │
│  │ │ ChatSessionRepository (Spring Data JPA) │   │           │
│  │ │ ChatMessageRepository                   │   │           │
│  │ │ UserRepository                          │   │           │
│  │ │ AgentAvailabilityRepository              │   │           │
│  │ └──────────────────────────────────────────┘   │           │
│  └──────────────────┬───────────────────────────┘           │
│                     │                                       │
└─────────────────────┼──────────────────────────────────────┘
                      │
                      │ SQL Queries (JPA/Hibernate)
                      │ • SELECT * FROM chat_sessions
                      │ • INSERT INTO chat_messages
                      │ • UPDATE users SET ...
                      │
┌─────────────────────▼──────────────────────────────────────┐
│               DATABASE LAYER (MySQL)                       │
├────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │    Users     │  │   Sessions   │  │   Messages   │    │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤    │
│  │ id (PK)      │  │ id (PK)      │  │ id (PK)      │    │
│  │ username     │  │ user_id (FK) │  │ session_id   │    │
│  │ email        │  │ agent_id     │  │ (FK)         │    │
│  │ password_hash│  │ status       │  │ sender_id    │    │
│  │ role         │  │ created_date │  │ content      │    │
│  │ created_date │  │ closed_date  │  │ timestamp    │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
│                                                            │
│  ┌──────────────────────────────────────────────────┐    │
│  │  Other Tables:                                   │    │
│  │  • Notifications  • Audit Logs                  │    │
│  │  • Analytics      • Session Queue               │    │
│  │  • Customer Profiles  • Agent Availability      │    │
│  └──────────────────────────────────────────────────┘    │
└────────────────────────────────────────────────────────────┘
```

## Component Interaction Diagram

### Request/Response Flow

```
┌─────────────────┐
│  React Browser  │
│   (ChatWindow)  │
└────────┬────────┘
         │
         │ 1. User clicks "Send Message"
         ↓
┌─────────────────────────────────┐
│ MessageInput Component          │
│  - Validates message text       │
│  - Creates request payload      │
└────────┬────────────────────────┘
         │
         │ 2. POST /api/messages
         │    { sessionId, content, ... }
         ↓
┌──────────────────────────────────┐
│ ChatMessageController (Backend)  │
│  - Receives HTTP request         │
│  - Validates input               │
└────────┬─────────────────────────┘
         │
         │ 3. Calls service layer
         ↓
┌──────────────────────────────────┐
│ ChatMessageService              │
│  - Business logic                │
│  - Validation                    │
│  - DTO conversion                │
└────────┬─────────────────────────┘
         │
         │ 4. Calls repository
         ↓
┌──────────────────────────────────┐
│ ChatMessageRepository (JPA)      │
│  - Executes SQL insert           │
│  - Returns saved entity          │
└────────┬─────────────────────────┘
         │
         │ 5. Data persisted in DB
         ↓
┌──────────────────────────────────┐
│ MySQL Database                   │
│  INSERT INTO chat_messages ...   │
└─────────────────────────────────┘
         │
         │ 6. HTTP 200 Response
         ↓
┌──────────────────────────────────┐
│ React Component                  │
│  - Updates local state           │
│  - Re-renders UI                 │
│  - Message appears in chat       │
└──────────────────────────────────┘
```

## Data Model Relationships

```
┌──────────────┐
│    Users     │
├──────────────┤
│ id (PK)      │
│ username     │
│ email        │◄────────────┐
└──────────────┘             │
        ▲                    │
        │                    │
        │ user_id (FK)       │
        │                    │
┌───────┴──────────────────┬─┴──────────┐
│                          │             │
│                          │             │
│                    ┌─────▼─────┐     ┌─▼────────────┐
│                    │  Sessions  │     │ Messages     │
│                    ├────────────┤     ├──────────────┤
│                    │ id (PK)    │     │ id (PK)      │
│                    │ user_id(FK)├────►│ session_id   │
│                    │ agent_id   │     │ (FK)         │
│                    │ status     │     │ sender_id    │
│                    │ created_at │     │ content      │
│                    └────────────┘     │ timestamp    │
│                                       └──────────────┘
│
│    Agents (Users with role='AGENT')
│
└────────────────────────────────────────
```

## Component State Management

### App.js (Parent Component)
```javascript
State:
├── sessions[]                 // All chat sessions
├── currentSession            // Currently active session
├── activeTab                 // 'chat' or 'overview'
└── loading                   // Loading state

Effect Hooks:
├── Fetch sessions on mount
├── Auto-refresh every 3s
└── Update current session
```

### ChatWindow.js
```javascript
State:
├── messages[]                // Messages in current session
├── agent                     // Agent info
├── loading                   // Fetching messages
└── sending                   // Sending message

Effect Hooks:
├── Fetch messages every 3s
├── Fetch agent status
└── Auto-scroll to latest
```

### MessageList.js
```javascript
Props:
├── messages[]                // Array of message objects
└── currentUserId            // For styling sent/received

Display Logic:
├── Map through messages
├── Differentiate sent/received by userId
└── Format timestamps
```

### SessionOverview.js
```javascript
State:
└── sessions[]               // All sessions

Computed:
├── totalSessions           // sessions.length
├── activeSessions         // Filter by status
├── waitingSessions        // Filter by status
└── closedSessions         // Filter by status
```

## API Endpoint Architecture

### Session Endpoints
```
GET    /api/sessions
       └─► Return: [{ id, userId, status, createdDate }, ...]

POST   /api/sessions
       ├─ Body: { userId, status }
       └─► Return: { id, userId, status, createdDate }

GET    /api/sessions/{id}
       └─► Return: { id, userId, status, createdDate }

PUT    /api/sessions/{id}
       ├─ Body: { status, ... }
       └─► Return: Updated session object

DELETE /api/sessions/{id}
       └─► Return: HTTP 204 No Content
```

### Message Endpoints
```
POST   /api/messages
       ├─ Body: { sessionId, senderId, receiverId, content }
       └─► Return: { id, sessionId, content, timestamp }

GET    /api/messages/session/{sessionId}
       └─► Return: [{ id, content, timestamp, senderId }, ...]

GET    /api/messages/{id}
       └─► Return: Single message object

PUT    /api/messages/{id}
       └─► Return: Updated message object
```

## Service Layer Architecture

### ChatMessageService
```
createMessage(dto)
├─ Validate input
├─ Create entity
├─ Save to repository
└─ Return DTO

getMessagesBySessionId(id)
├─ Fetch from repository
├─ Map to DTOs
└─ Return list

markAsRead(messageId)
└─ Update and persist
```

### ChatSessionService
```
createSession(dto)
├─ Validate user exists
├─ Create entity
├─ Save to repository
└─ Return DTO

getSessionById(id)
└─ Fetch and return

deleteSession(id)
└─ Delete by ID
```

### UserService
```
getUserById(id)
└─ Fetch from repository

updateUser(id, dto)
├─ Update entity
└─ Persist changes

deleteUser(id)
└─ Delete user
```

## Real-Time Polling Mechanism

```javascript
// Frontend Polling Strategy
setInterval(() => {
  // Every 3 seconds:
  1. Fetch messages for current session
  2. Fetch agent status
  3. Update component state
  4. React re-renders with new data
}, 3000)

// This creates the "real-time" effect
// Alternative: WebSocket for true real-time (future enhancement)
```

## Error Handling Flow

```
┌─────────────────────────┐
│  React Component        │
│  try/catch block        │
└──────────────┬──────────┘
               │
               ▼
┌─────────────────────────┐
│  Fetch API Request      │
│  (might fail)           │
└──────────────┬──────────┘
               │
         ┌─────┴─────┐
         │           │
        Success    Error
         │           │
         ▼           ▼
      [Show]     [Handle]
      Message    ├─ Check status
      in Chat    ├─ Log error
               ├─ Show alert
               └─ Retry option
```

## Security Architecture

```
Request Flow:
┌──────────────┐
│  React App   │ 
└──────┬───────┘
       │
       │ 1. Include JWT token in headers
       │    Authorization: Bearer <token>
       ▼
┌──────────────────────┐
│  Spring Security     │
│  Filter Chain        │
└──────┬───────────────┘
       │
       │ 2. Extract & validate token
       ▼
┌──────────────────────┐
│  JWT Verification    │
│  (signature check)    │
└──────┬───────────────┘
       │
       ├─ Valid ───► Grant access
       └─ Invalid ─► Return 401 Unauthorized
```

## Database Schema Relationships

```
Users (1) ──── (N) ChatSessions
  │
  └──────► Implements roles: ADMIN, AGENT, USER

ChatSessions (1) ──── (N) ChatMessages
  │
  ├─ Status: WAITING, CONNECTED, CLOSED
  └─ Tracks user-agent conversations

ChatMessages
  ├─ sender_id: User/Agent who sent
  ├─ receiver_id: Recipient
  ├─ content: Message text
  └─ timestamp: When sent

Additional Tables:
├── AgentAvailability ─ Track agent status
├── Notifications ────── User notifications
├── AuditLog ────────── System action log
├── SessionQueue ──── Queue management
└── CustomerProfile ── Customer data
```

## Performance Optimization Strategy

```
Frontend:
├─ React.memo for components that don't change often
├─ useCallback for memoized functions
├─ useRef for DOM access without re-render
└─ Lazy loading for heavy components

Backend:
├─ Connection pooling for database
├─ Pagination for large datasets
├─ Caching for frequently accessed data
├─ Indexing on foreign keys
└─ Compiled queries

Network:
├─ 3-second polling interval (balance between latency & load)
├─ Batch API requests where possible
├─ Compress responses
└─ Future: WebSocket for better real-time
```

## Deployment Architecture

```
Development:
├─ Backend: localhost:8080
├─ Frontend: localhost:3000
└─ Database: localhost MySQL

Production:
├─ Backend Server (Tomcat in JAR)
│  ├─ Port 8080 (internal)
│  └─ Port 443/80 (via reverse proxy)
│
├─ Frontend (Static files)
│  ├─ Built React app
│  └─ Served via CDN or Nginx
│
└─ Database Server
   └─ MySQL on separate machine
      └─ SSL connection from app server
```

---

## Key Design Decisions

1. **3-Second Polling** - Balance between real-time feel and server load
2. **Constructor Injection** - Better testability than field injection
3. **Service Layer** - Separation of business logic from controllers
4. **Repository Pattern** - Clean data access abstraction
5. **React Hooks** - Modern functional component approach
6. **CSS Grid/Flexbox** - Responsive design without Bootstrap
7. **JWT Authentication** - Stateless and scalable
8. **Separate Frontend/Backend** - Independent deployment and scaling

---

This architecture provides scalability, maintainability, and follows industry best practices!
