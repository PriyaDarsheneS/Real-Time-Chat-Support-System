import React, { useState, useEffect, useRef, useCallback } from 'react';
import './ChatWindow.css';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import api from '../utils/api';

function ChatWindow({
  session,
  apiBaseUrl = 'http://localhost:8080/api',
  messages: propMessages,
  myId,
  recipient,
  online,
  onSendMessage,
  onEndChat,
  onDeleteChat
}) {
  const [internalMessages, setInternalMessages] = useState([]);
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesCacheRef = useRef({});
  const currentSessionIdRef = useRef(null);

  const isControlled = propMessages !== undefined;
  const effectiveUserId = myId || session?.customerId || session?.userId || 'customer';
  const effectiveSessionId = session?.id || session?.sessionId;
  const isClosed = session?.status === 'CLOSED';
  const activeMessages = isControlled ? propMessages : internalMessages;

  const scrollToBottom = (smooth = true) => {
    if (typeof messagesEndRef.current?.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    }
  };

  const markAsRead = useCallback(async (sId, userId) => {
    if (!sId) return;
    try {
      const updated = await api.markSessionMessagesAsRead(sId, userId);
      if (Array.isArray(updated) && updated.length > 0) {
        if (currentSessionIdRef.current === sId) {
          setInternalMessages(updated);
          messagesCacheRef.current[sId] = updated;
        }
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const fetchMessages = useCallback(async (silent = false) => {
    if (!effectiveSessionId || isControlled) return;
    try {
      if (!silent && !messagesCacheRef.current[effectiveSessionId]) {
        setLoading(true);
      }
      let data = await api.getMessagesBySessionId(effectiveSessionId);
      if (Array.isArray(data)) {
        messagesCacheRef.current[effectiveSessionId] = data;
        // Only update state if this is still the active session
        if (currentSessionIdRef.current === effectiveSessionId) {
          setInternalMessages(data);
          // Mark unread messages sent by the other party as read
          if (!isClosed) {
            markAsRead(effectiveSessionId, effectiveUserId);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [effectiveSessionId, isControlled, isClosed, effectiveUserId, markAsRead]);

  const fetchAgentStatus = useCallback(async () => {
    if (!session?.agentId) return;
    try {
      const data = await api.getAvailability(session.agentId);
      if (data) setAgent(data);
    } catch (error) {
      console.error('Error fetching agent status:', error);
    }
  }, [session?.agentId]);

  // Handle Session Change with 0ms Transition & Cache
  useEffect(() => {
    currentSessionIdRef.current = effectiveSessionId;

    if (effectiveSessionId && !isControlled) {
      // 1. Immediately load from cache if available, or reset to empty (no previous session flicker)
      if (messagesCacheRef.current[effectiveSessionId]) {
        setInternalMessages(messagesCacheRef.current[effectiveSessionId]);
      } else {
        setInternalMessages([]);
      }

      // 2. Fetch fresh data
      fetchMessages(Boolean(messagesCacheRef.current[effectiveSessionId]));
      fetchAgentStatus();

      // 3. Mark unread messages as read
      if (!isClosed) {
        markAsRead(effectiveSessionId, effectiveUserId);
      }

      // 4. Polling for live updates
      const interval = setInterval(() => {
        if (!isClosed) {
          fetchMessages(true);
          fetchAgentStatus();
        }
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [effectiveSessionId, isControlled, isClosed, effectiveUserId, fetchMessages, fetchAgentStatus, markAsRead]);

  useEffect(() => {
    scrollToBottom(false);
  }, [effectiveSessionId]);

  useEffect(() => {
    scrollToBottom(true);
  }, [activeMessages.length]);

  const handleSendMessage = async (content) => {
    if (onSendMessage) {
      onSendMessage(content);
      return;
    }

    if (!content.trim() || !effectiveSessionId || isClosed) return;

    try {
      setSending(true);
      const tempId = Date.now();
      const isAgent = String(effectiveUserId).toLowerCase() === String(session?.agentId || '').toLowerCase();
      const receiverId = isAgent
        ? (session?.customerId || session?.userId || 'customer')
        : (session?.agentId || 'agent_sarah');

      const optimisticMsg = {
        id: tempId,
        messageId: tempId,
        sessionId: Number(effectiveSessionId),
        senderId: effectiveUserId,
        receiverId: receiverId,
        content: content.trim(),
        messageType: 'TEXT',
        isRead: false,
        deliveryStatus: 'SENT',
        timestamp: new Date().toISOString()
      };

      // Immediate UI update
      setInternalMessages((prev) => {
        const next = [...prev, optimisticMsg];
        messagesCacheRef.current[effectiveSessionId] = next;
        return next;
      });

      // API call
      const saved = await api.createMessage({
        sessionId: Number(effectiveSessionId),
        senderId: effectiveUserId,
        receiverId: receiverId,
        content: content.trim(),
        messageType: 'TEXT',
        isRead: false,
        deliveryStatus: 'SENT'
      });

      if (saved) {
        setInternalMessages((prev) => {
          const next = prev.map((m) =>
            (m.id === tempId || m.messageId === tempId) ? { ...m, ...saved, deliveryStatus: saved.deliveryStatus || 'DELIVERED' } : m
          );
          messagesCacheRef.current[effectiveSessionId] = next;
          return next;
        });
      }

      setTimeout(() => fetchMessages(true), 400);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleEndChat = async () => {
    if (onEndChat) {
      onEndChat();
      return;
    }

    if (!effectiveSessionId) return;

    try {
      await api.closeSession(effectiveSessionId);
      if (session) {
        session.status = 'CLOSED';
      }
      fetchMessages(true);
    } catch (error) {
      console.error('Error ending chat:', error);
    }
  };

  const readCount = activeMessages.filter((m) => Boolean(m.isRead)).length;
  const unreadCount = activeMessages.filter((m) => !m.isRead).length;

  return (
    <div className="chat-window" data-testid="chat-window">
      <ChatHeader
        session={session}
        agent={agent}
        recipient={recipient}
        online={online}
        onEndChat={handleEndChat}
        onDeleteChat={onDeleteChat}
      />

      <div className="chat-telemetry-bar">
        <div className="telemetry-item">
          <span className="telemetry-label">Session:</span>
          <strong>#{effectiveSessionId || 'Live'}</strong>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">Total Messages:</span>
          <span className="badge-pill-telemetry">{activeMessages.length}</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">Receipts:</span>
          <span className="badge-pill-telemetry green">✓✓ {readCount} Read</span>
        </div>
        {unreadCount > 0 && (
          <div className="telemetry-item">
            <span className="telemetry-label">Unread:</span>
            <span className="badge-pill-telemetry amber">● {unreadCount} Pending</span>
          </div>
        )}
      </div>

      {isClosed && (
        <div className="session-ended-banner">
          <span className="banner-icon">🔒</span>
          <div className="banner-text">
            <strong>Past Chat Session Transcript (Resolved)</strong>
            <span>This conversation is closed. You are reviewing the historical transcript.</span>
          </div>
          <span className="banner-status-badge">RESOLVED</span>
        </div>
      )}

      <div className="chat-body">
        {loading && activeMessages.length === 0 ? (
          <div className="empty-messages">
            <div className="chat-spinner">⚡</div>
            <p>Loading messages...</p>
          </div>
        ) : (
          <MessageList
            messages={activeMessages}
            currentUserId={effectiveUserId}
            myId={myId}
          />
        )}
        <div ref={messagesEndRef} />
      </div>

      <MessageInput
        onSend={handleSendMessage}
        onSendMessage={handleSendMessage}
        isLoading={sending}
        disabled={isClosed}
        placeholder={
          isClosed
            ? 'This session is resolved and closed. Start a new session to send messages.'
            : 'Type your message... (Press Enter to send, Shift+Enter for newline)'
        }
      />
    </div>
  );
}

export default ChatWindow;
