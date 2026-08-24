# Real-Time Chat Support System - Complete Setup Guide

## 📋 Table of Contents

1. [System Requirements](#system-requirements)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [Running the Application](#running-the-application)
5. [Configuration](#configuration)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

---

## 🔧 System Requirements

### Required Software
- **Java**: JDK 17 or higher
- **Node.js**: v14 or higher
- **npm**: v6 or higher (comes with Node.js)
- **Maven**: v3.6 or higher
- **MySQL**: v8.0 or higher (or use H2 for development)

### Optional
- Git for version control
- Postman for API testing
- VS Code with extensions for development

---

## 🚀 Backend Setup

### Step 1: Navigate to Spring Boot Directory
```bash
cd springapp
```

### Step 2: Configure Database

**Option A: Using MySQL**
1. Create a new database:
```sql
CREATE DATABASE chat_support_db;
```

2. Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/chat_support_db
spring.datasource.username=root
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=update
spring.jpa.database-platform=org.hibernate.dialect.MySQL8Dialect
```

**Option B: Using H2 (In-Memory Database - for development)**
```properties
spring.datasource.url=jdbc:h2:mem:testdb
spring.datasource.driverClassName=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=
spring.h2.console.enabled=true
spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
```

### Step 3: Install Dependencies & Build

```bash
# Clean and compile
mvn clean compile

# Run tests
mvn test

# Build the project
mvn clean install -DskipTests
```

### Step 4: Run the Backend Server

```bash
# Using Maven
mvn spring-boot:run

# Or directly running the JAR
java -jar target/springapp-0.0.1-SNAPSHOT.jar
```

**Expected Output:**
```
2026-08-15 20:45:00.000  INFO ... : Tomcat started on port(s): 8080 (http)
2026-08-15 20:45:00.000  INFO ... : Real-Time Chat Support System started successfully
```

**Backend URL:** `http://localhost:8080`

---

## 🎨 Frontend Setup

### Step 1: Navigate to React Directory
```bash
cd reactapp
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages from `package.json`

### Step 3: Configure API Endpoint (if needed)

Edit `src/App.js`:
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

### Step 4: Run Development Server

```bash
npm start
```

**Expected Output:**
```
Compiled successfully!

You can now view reactapp in the browser.
  Local:            http://localhost:3000
  On Your Network:  http://your-ip:3000
```

**Frontend URL:** `http://localhost:3000`

---

## ▶️ Running the Application

### With Both Frontend and Backend

**Terminal 1 - Backend:**
```bash
cd springapp
mvn spring-boot:run
```

**Terminal 2 - Frontend:**
```bash
cd reactapp
npm start
```

**Terminal 3 (Optional) - Database Management:**
```bash
# If using H2, access H2 console at:
# http://localhost:8080/h2-console
```

### Application Access

- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:8080/api`
- **Swagger API Docs:** `http://localhost:8080/swagger-ui.html` (if configured)
- **H2 Console:** `http://localhost:8080/h2-console` (if using H2)

---

## ⚙️ Configuration

### Backend Configuration

Edit `src/main/resources/application.properties`:

```properties
# Server
server.port=8080
server.servlet.context-path=/

# Database
spring.datasource.url=jdbc:mysql://localhost:3306/chat_support_db
spring.datasource.username=root
spring.datasource.password=password
spring.jpa.hibernate.ddl-auto=update

# Logging
logging.level.root=INFO
logging.level.com.examly=DEBUG

# JWT
app.jwt.secret=your-secret-key
app.jwt.expiration=86400000
```

### Frontend Configuration

Create `.env` file in `reactapp/`:

```env
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_ENV=development
```

---

## 🧪 Testing

### Backend Tests

```bash
cd springapp

# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=ChatMessageControllerTest

# Run with coverage
mvn test jacoco:report
```

### Frontend Tests

```bash
cd reactapp

# Run all tests
npm test

# Run specific test file
npm test ChatWindow.test.js

# Run with coverage
npm test -- --coverage
```

---

## 🆘 Troubleshooting

### Backend Issues

**Port 8080 already in use:**
```bash
# Kill process using port 8080
# On Windows:
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# On Mac/Linux:
lsof -ti:8080 | xargs kill -9
```

**Database connection error:**
- Verify MySQL is running
- Check database credentials in `application.properties`
- Ensure database exists
- Check firewall settings

**Compilation errors:**
```bash
# Clean and rebuild
mvn clean compile
```

### Frontend Issues

**Cannot connect to backend:**
- Verify backend is running on port 8080
- Check `API_BASE_URL` in `src/App.js`
- Clear browser cache (Ctrl+Shift+Delete)
- Check browser console for errors

**Dependencies issues:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install
npm start
```

**Port 3000 already in use:**
```bash
# Use different port
PORT=3001 npm start
```

### General Issues

**Application won't start:**
1. Check Java version: `java -version`
2. Check Node version: `node -v`
3. Check npm version: `npm -v`
4. Clear caches and rebuild
5. Check for error messages in console

**Messages not loading:**
1. Refresh page (F5)
2. Check Network tab in DevTools (F12)
3. Verify backend API is responding
4. Check browser console for errors

**Styling looks broken:**
1. Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
2. Clear browser cache
3. Restart development server

---

## 📊 Project Structure Overview

```
project-root/
├── springapp/                          # Spring Boot Backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/examly/springapp/
│   │   │   │       ├── controller/     # REST Controllers
│   │   │   │       ├── service/        # Business Logic
│   │   │   │       ├── model/          # Entity Models
│   │   │   │       ├── repository/     # Data Access
│   │   │   │       ├── config/         # Configuration
│   │   │   │       └── security/       # Security & JWT
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   │       └── java/
│   │           └── com/examly/springapp/
│   │               └── [test files]
│   ├── pom.xml                         # Maven Configuration
│   └── mvnw                            # Maven Wrapper
│
├── reactapp/                           # React Frontend
│   ├── src/
│   │   ├── components/                 # React Components
│   │   ├── App.js                      # Main Component
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── public/
│   │   ├── index.html
│   │   └── favicon.ico
│   ├── package.json                    # NPM Dependencies
│   └── package-lock.json
│
├── FRONTEND_README.md                  # Frontend Documentation
└── SETUP_GUIDE.md                      # This File
```

---

## 🔐 Security Recommendations

1. **Change JWT Secret** in `application.properties`
2. **Use Environment Variables** for sensitive data
3. **Enable HTTPS** in production
4. **Implement Rate Limiting** for API endpoints
5. **Add Input Validation** on both client and server
6. **Use Strong Database Passwords**
7. **Implement CORS** properly for production

---

## 📝 API Examples

### Create a Chat Session

**Request:**
```bash
curl -X POST http://localhost:8080/api/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "status": "WAITING"
  }'
```

**Response:**
```json
{
  "id": 1,
  "userId": "user123",
  "status": "WAITING",
  "createdDate": "2026-08-15T20:45:00"
}
```

### Send a Message

**Request:**
```bash
curl -X POST http://localhost:8080/api/messages \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": 1,
    "senderId": "user123",
    "receiverId": "agent001",
    "content": "Hello, I need help!",
    "messageType": "TEXT"
  }'
```

### Get Messages for a Session

**Request:**
```bash
curl http://localhost:8080/api/messages/session/1
```

---

## 🎓 Learning Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev)
- [Maven Documentation](https://maven.apache.org)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [REST API Best Practices](https://restfulapi.net)

---

## ✅ Verification Checklist

- [ ] Java 17+ installed
- [ ] Node.js v14+ installed
- [ ] MySQL installed and running (or using H2)
- [ ] Backend compiles successfully
- [ ] Backend starts on port 8080
- [ ] Frontend installs dependencies successfully
- [ ] Frontend starts on port 3000
- [ ] Can load frontend in browser
- [ ] Can create new chat session
- [ ] Can send and receive messages
- [ ] Agent status shows correctly

---

## 🆘 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review error messages in console
3. Check browser DevTools (F12)
4. Verify all services are running
5. Consult the documentation

---

**Good Luck! 🚀 Your Real-Time Chat Support System is ready to go!**
