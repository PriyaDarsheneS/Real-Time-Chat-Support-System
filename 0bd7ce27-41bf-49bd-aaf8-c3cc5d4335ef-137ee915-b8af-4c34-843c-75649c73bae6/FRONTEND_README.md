# Real-Time Chat Support System - Frontend

## Overview

A modern, professional React-based frontend for the Real-Time Chat Support System. The application facilitates real-time communication between customers and support agents with a beautiful, responsive interface.

## Features

✅ **Real-Time Chat Interface** - Send and receive messages instantly  
✅ **Multiple Chat Sessions** - Manage multiple concurrent support sessions  
✅ **Agent Status** - View agent availability and online status  
✅ **Session Overview** - Analytics dashboard showing session statistics  
✅ **Responsive Design** - Works seamlessly on desktop and mobile devices  
✅ **Modern UI** - Clean, intuitive interface with smooth animations  
✅ **Auto-Refresh** - Messages and status update automatically every 3 seconds  

## Project Structure

```
reactapp/
├── src/
│   ├── components/
│   │   ├── ChatWindow.js          # Main chat component
│   │   ├── ChatWindow.css
│   │   ├── ChatHeader.js           # Chat header with agent status
│   │   ├── MessageList.js          # Message display
│   │   ├── MessageInput.js         # Message input area
│   │   ├── SessionOverview.js      # Statistics dashboard
│   │   └── SessionOverview.css
│   ├── App.js                      # Main application component
│   ├── App.css                     # Application styling
│   ├── index.js                    # React entry point
│   └── index.css                   # Global styles
├── public/
│   ├── index.html                  # HTML template
│   ├── favicon.ico
│   ├── manifest.json
│   └── robots.txt
├── package.json                    # Dependencies
└── README.md                        # This file
```

## Getting Started

### Prerequisites

- Node.js v14+ installed
- npm or yarn package manager
- Spring Boot backend running on `http://localhost:8080`

### Installation

1. **Navigate to the React app directory:**
```bash
cd reactapp
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure API endpoint** (if needed):

Edit `src/App.js` and change the `API_BASE_URL` variable:
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

### Running the Application

**Development Mode:**
```bash
npm start
```

The application will open in your default browser at `http://localhost:3000`

**Production Build:**
```bash
npm run build
```

This creates an optimized production build in the `build/` directory.

**Running Tests:**
```bash
npm test
```

## API Endpoints Used

The frontend communicates with the following backend endpoints:

### Sessions
- `GET /api/sessions` - Fetch all sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions/{id}` - Get session details
- `PUT /api/sessions/{id}` - Update session

### Messages
- `GET /api/messages/session/{sessionId}` - Get messages for session
- `POST /api/messages` - Send new message

### Agent Availability
- `GET /api/availability/{agentId}` - Get agent status

## Component Documentation

### ChatWindow
Main chat component handling message exchange and session management.

**Props:**
- `session` - Current session object
- `apiBaseUrl` - Backend API base URL

**Features:**
- Auto-fetches messages every 3 seconds
- Scrolls to latest message automatically
- Send and receive messages
- End chat session

### MessageList
Displays all messages in the conversation.

**Props:**
- `messages` - Array of message objects
- `currentUserId` - Current user ID

**Features:**
- Message avatars with user initials
- Time stamps for each message
- Different styling for sent vs received messages
- Smooth animations

### MessageInput
Text input area for composing messages.

**Props:**
- `onSendMessage` - Callback when message is sent
- `isLoading` - Loading state

**Features:**
- Auto-expanding textarea
- Send on Enter (Shift+Enter for new line)
- Message validation
- Loading indicator

### SessionOverview
Dashboard showing statistics and all sessions.

**Features:**
- Total sessions count
- Active/Waiting/Closed session counts
- Session table with details
- Session duration calculation
- Responsive table layout

## Styling

The application uses a modern gradient color scheme:
- **Primary**: `#667eea` (Indigo)
- **Secondary**: `#764ba2` (Purple)
- **Success**: `#4caf50` (Green)
- **Warning**: `#ff9800` (Orange)
- **Danger**: `#f44336` (Red)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Optimizations

- Component lazy loading
- Optimized re-renders with React hooks
- Auto-scrolling with smooth animations
- Efficient message rendering
- Responsive images and icons

## Troubleshooting

### Cannot connect to backend
- Ensure Spring Boot server is running on `http://localhost:8080`
- Check `API_BASE_URL` in `src/App.js`
- Verify CORS is enabled in backend
- Check browser console for error messages

### Messages not loading
- Refresh the page (F5)
- Check network tab in browser DevTools
- Verify session ID is correct
- Check backend API response

### UI not responsive
- Clear browser cache (Ctrl+Shift+Delete)
- Hard refresh (Ctrl+Shift+R)
- Restart dev server: `npm start`

## Future Enhancements

- 🔐 User authentication and login
- 📎 File attachment support
- 🔔 Push notifications
- 🌙 Dark mode theme
- 🌍 Multi-language support
- 📱 Native mobile apps
- 🎥 Video call integration
- 💾 Chat history and search

## Development Tips

1. **Use React DevTools browser extension** for easier debugging
2. **Check browser console** (F12) for error messages
3. **Use network tab** to inspect API calls
4. **Test responsive design** with DevTools device toggle
5. **Use `console.log()`** for debugging (will show in browser console)

## Contributing

To contribute improvements:

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Create a pull request

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review browser console errors
3. Check network requests in DevTools
4. Verify backend is running correctly

## License

This project is part of the Real-Time Chat Support System.

---

**Happy Coding! 🚀**
