import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from '../utils/api';
import ChatWindow from './ChatWindow';
import NotificationsView from './NotificationsView';
import { formatTime } from '../utils/dateUtils';

function CustomerPortal({ currentUser, onLogout }) {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [queueItem, setQueueItem] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'history' | 'notifications'

  // Agent Picker Modal state
  const [showAgentModal, setShowAgentModal] = useState(false);
  const [agentRoster, setAgentRoster] = useState([]);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [issueCategory, setIssueCategory] = useState('General Support');
  const [initialInquiry, setInitialInquiry] = useState('');

  const customerId = currentUser?.username || 'customer';
  const activeSessionRef = useRef(activeSession);
  activeSessionRef.current = activeSession;

  const fetchCustomerSessions = useCallback(async () => {
    try {
      const all = await api.getAllSessions();
      if (Array.isArray(all)) {
        // Filter sessions belonging to this customer
        const mySessions = all.filter(
          (s) => String(s.customerId || s.userId || '').toLowerCase() === customerId.toLowerCase()
        );
        setSessions(mySessions);

        const currentActive = activeSessionRef.current;
        if (!currentActive && mySessions.length > 0) {
          const live = mySessions.find((s) => s.status === 'ACTIVE' || s.status === 'CONNECTED');
          if (live) {
            setActiveSession(live);
          } else {
            setActiveSession(mySessions[0]);
          }
        } else if (currentActive) {
          const updated = mySessions.find(
            (s) => (s.sessionId || s.id) === (currentActive.sessionId || currentActive.id)
          );
          if (updated && updated.status !== currentActive.status) {
            setActiveSession(updated);
          }
        }
      }
    } catch (err) {
      console.warn('Error fetching customer sessions:', err);
    }
  }, [customerId]);

  // Check queue status
  const checkQueueStatus = useCallback(async () => {
    if (!queueItem) return;
    try {
      const queueList = await api.getAllQueueItems();
      const myItem = queueList.find(
        (q) => (q.queueId || q.id) === (queueItem.queueId || queueItem.id)
      );

      if (myItem && myItem.status === 'ASSIGNED') {
        setStatusMessage('An agent has accepted your chat! Connecting now...');
        setQueueItem(null);
        await fetchCustomerSessions();
      }
    } catch (err) {
      console.warn('Error checking queue:', err);
    }
  }, [queueItem, fetchCustomerSessions]);

  useEffect(() => {
    fetchCustomerSessions();
    const interval = setInterval(() => {
      fetchCustomerSessions();
      checkQueueStatus();
    }, 3500);
    return () => clearInterval(interval);
  }, [fetchCustomerSessions, checkQueueStatus]);

  // Open Agent Selector Modal & fetch live roster
  const handleOpenAgentPicker = async () => {
    setShowAgentModal(true);
    try {
      setLoadingRoster(true);
      const availabilities = await api.getAllAvailability();
      if (Array.isArray(availabilities) && availabilities.length > 0) {
        setAgentRoster(availabilities);
        // Pre-select first available agent if any
        const firstAvail = availabilities.find(a => (a.status || '').toUpperCase() === 'AVAILABLE');
        if (firstAvail) {
          setSelectedAgentId(firstAvail.agentId);
        } else {
          setSelectedAgentId(availabilities[0].agentId);
        }
      } else {
        // Fallback default agents
        setAgentRoster([
          { agentId: 'agent_sarah', status: 'AVAILABLE', skills: 'Customer Support, Billing', currentChatCount: 0, maxConcurrentChats: 5 },
          { agentId: 'agent_alex', status: 'AVAILABLE', skills: 'Technical Support, Integrations', currentChatCount: 0, maxConcurrentChats: 5 }
        ]);
        setSelectedAgentId('agent_sarah');
      }
    } catch (err) {
      console.warn('Error fetching agent availability roster:', err);
    } finally {
      setLoadingRoster(false);
    }
  };

  // Connect to specifically selected agent
  const handleConfirmStartChat = async (e) => {
    if (e) e.preventDefault();
    try {
      setConnecting(true);
      setShowAgentModal(false);

      const targetAgent = agentRoster.find(a => a.agentId === selectedAgentId);
      const isTargetAvailable = targetAgent && (targetAgent.status || '').toUpperCase() === 'AVAILABLE';

      if (!isTargetAvailable) {
        // Agent is busy/away/offline -> Put inquiry in queue targeted to that agent
        setStatusMessage(`Specialist ${selectedAgentId} is currently ${(targetAgent?.status || 'BUSY').toLowerCase()}. Adding you to the Live Queue...`);
        const queuePayload = {
          customerId: customerId,
          status: 'WAITING',
          priority: 'NORMAL',
          issueCategory: issueCategory || 'Inbound Inquiry',
          initialMessage: initialInquiry.trim() || `Customer requested specialist ${selectedAgentId}.`,
          estimatedWaitTime: 4
        };
        const qItem = await api.addToQueue(queuePayload);
        setQueueItem(qItem);
        setStatusMessage(`Inquiry ticket #${qItem.queueId || qItem.id} placed in queue for ${selectedAgentId}.`);
        return;
      }

      // Target agent is available -> Direct live connection
      setStatusMessage(`Establishing direct live chat with specialist ${selectedAgentId}...`);
      const sessionPayload = {
        customerId: customerId,
        agentId: selectedAgentId,
        status: 'ACTIVE',
        priority: 'NORMAL',
        tags: issueCategory || 'Live Support'
      };

      const newSession = await api.createSession(sessionPayload);
      setActiveSession(newSession);
      setStatusMessage(`Connected with ${selectedAgentId}!`);

      // If customer provided an initial inquiry note, send it as first message
      if (initialInquiry.trim() && (newSession.sessionId || newSession.id)) {
        try {
          await api.createMessage({
            sessionId: Number(newSession.sessionId || newSession.id),
            senderId: customerId,
            receiverId: selectedAgentId,
            content: initialInquiry.trim(),
            messageType: 'TEXT',
            isRead: false,
            deliveryStatus: 'SENT'
          });
        } catch (msgErr) {
          console.warn('Could not post initial message:', msgErr);
        }
      }

      setInitialInquiry('');
      await fetchCustomerSessions();
      setActiveTab('chat');
    } catch (err) {
      console.error('Failed to start chat session:', err);
      const errMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Could not establish chat session.';
      setStatusMessage(`Session error: ${typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg)}`);
    } finally {
      setConnecting(false);
    }
  };

  const handleEndChat = async () => {
    if (!activeSession) return;
    try {
      const sId = activeSession.sessionId || activeSession.id;
      await api.closeSession(sId);
      setStatusMessage(`Session #${sId} closed and saved to history.`);
      setActiveSession(prev => prev ? { ...prev, status: 'CLOSED' } : null);
      await fetchCustomerSessions();
    } catch (err) {
      console.error('Error closing session:', err);
    }
  };

  const liveSessions = sessions.filter((s) => s.status === 'ACTIVE' || s.status === 'CONNECTED');
  const pastSessions = sessions.filter((s) => s.status === 'CLOSED');

  return (
    <div className="portal-layout customer-portal">
      {/* Top Welcome / Hero Banner */}
      <div className="portal-hero-card">
        <div className="hero-details">
          <div className="user-welcome-badge">
            <span className="welcome-avatar">👤</span>
            <div>
              <h2>Welcome, {customerId}</h2>
              <span className="customer-status-pill">Customer Live Engagement Portal</span>
            </div>
          </div>
          <p className="hero-text">
            Choose your preferred support specialist, initiate real-time inquiries, or inspect past resolved transcripts.
          </p>
        </div>

        <div className="hero-action-box">
          <button
            className="btn-connect-agent"
            onClick={handleOpenAgentPicker}
            disabled={connecting || (activeSession && activeSession.status === 'ACTIVE')}
          >
            {connecting ? (
              '⚡ Connecting...'
            ) : activeSession && activeSession.status === 'ACTIVE' ? (
              '💬 Live Chat in Progress'
            ) : (
              '⚡ Choose Specialist & Start Chat'
            )}
          </button>
        </div>
      </div>

      {/* Live Status / Toast Banner */}
      {statusMessage && (
        <div className="portal-toast-banner">
          <span>🔔 {statusMessage}</span>
          <button onClick={() => setStatusMessage('')}>✕</button>
        </div>
      )}

      {/* In-Queue Card if waiting */}
      {queueItem && (
        <div className="queue-waiting-banner">
          <div className="queue-spinner">⏳</div>
          <div className="queue-info-text">
            <h4>You are in the Support Queue</h4>
            <p>Ticket #{queueItem.queueId || queueItem.id} • Status: <strong>WAITING</strong>. An available specialist will accept your chat shortly.</p>
          </div>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="portal-content-grid">
        
        {/* Left Sidebar: Sessions List & Navigation */}
        <div className="portal-sidebar-panel">
          <div className="sidebar-nav-tabs">
            <button
              className={`sidebar-tab ${activeTab === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              💬 Active ({liveSessions.length})
            </button>
            <button
              className={`sidebar-tab ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              📜 Past History ({pastSessions.length})
            </button>
            <button
              className={`sidebar-tab ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              🔔 Alerts
            </button>
          </div>

          <div className="sidebar-sessions-list">
            <div className="list-section-header">
              {activeTab === 'history' ? 'Past Ended Sessions' : 'Your Live & Recent Sessions'}
            </div>

            {sessions.length === 0 ? (
              <div className="empty-sidebar-box">
                <p>No chat sessions found. Click 'Choose Specialist & Start Chat' above.</p>
              </div>
            ) : (
              (activeTab === 'history' ? pastSessions : sessions).map((s) => {
                const sId = s.sessionId || s.id;
                const isSelected = activeSession && (activeSession.sessionId || activeSession.id) === sId;
                const isLive = s.status === 'ACTIVE' || s.status === 'CONNECTED';

                return (
                  <div
                    key={sId}
                    className={`session-card-compact ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setActiveSession(s);
                      setActiveTab('chat');
                    }}
                  >
                    <div className="session-card-top">
                      <span className="session-agent-name">🎧 {s.agentId || 'Support Specialist'}</span>
                      <span className={`status-pill ${isLive ? 'status-active' : 'status-closed'}`}>
                        {isLive ? '🟢 LIVE' : 'RESOLVED'}
                      </span>
                    </div>
                    <div className="session-card-bottom">
                      <span className="session-id-label">Session #{sId}</span>
                      <span className="session-time-label">
                        {formatTime(s.createdDate || s.startTime || s.timestamp, '')}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Main Area: Chat Window / History / Notifications */}
        <div className="portal-main-panel">
          {activeTab === 'notifications' ? (
            <NotificationsView currentUserId={customerId} />
          ) : activeTab === 'history' && !activeSession ? (
            <div className="history-view-panel">
              <div className="history-header">
                <h3>📜 Completed Inquiries History</h3>
                <p>Select any closed session from the left sidebar to view the historical transcript.</p>
              </div>
              <div className="history-empty-state">
                <span>📁</span>
                <p>Click on any past session to inspect the complete conversation log.</p>
              </div>
            </div>
          ) : activeSession ? (
            <ChatWindow
              session={activeSession}
              myId={customerId}
              recipient={{ name: activeSession.agentId || 'Support Specialist' }}
              online={activeSession.status === 'ACTIVE' || activeSession.status === 'CONNECTED'}
              onEndChat={handleEndChat}
            />
          ) : (
            <div className="no-chat-selected-card">
              <div className="no-chat-icon">💬</div>
              <h3>No Active Chat Selected</h3>
              <p>
                Click <strong>"Choose Specialist & Start Chat"</strong> above to select an available agent and begin a live session.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Select Support Specialist */}
      {showAgentModal && (
        <div className="modal-backdrop" onClick={() => setShowAgentModal(false)}>
          <div className="modal-content-clean" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px' }}>
            <div className="modal-header-clean">
              <div>
                <h3>🎧 Select a Support Specialist</h3>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '3px 0 0' }}>
                  Pick an available specialist to start live chat immediately.
                </p>
              </div>
              <button className="btn-modal-close" onClick={() => setShowAgentModal(false)}>✕</button>
            </div>

            <form onSubmit={handleConfirmStartChat} className="modal-form-clean">
              <div className="form-field-group">
                <label className="form-field-label">Choose Specialist</label>
                {loadingRoster ? (
                  <p style={{ fontSize: '13px', color: '#64748b' }}>Checking agent availability...</p>
                ) : (
                  <div className="agent-picker-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                    {agentRoster.map((agent) => {
                      const isAvail = (agent.status || '').toUpperCase() === 'AVAILABLE';
                      const isSelected = selectedAgentId === agent.agentId;

                      return (
                        <div
                          key={agent.agentId}
                          onClick={() => setSelectedAgentId(agent.agentId)}
                          style={{
                            border: isSelected ? '2px solid #1d72f2' : '1px solid #e2e8f0',
                            background: isSelected ? '#eff6ff' : '#ffffff',
                            borderRadius: '10px',
                            padding: '12px 16px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontSize: '24px' }}>🎧</span>
                            <div>
                              <strong style={{ fontSize: '14px', color: '#0f172a' }}>{agent.agentId}</strong>
                              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                                {agent.skills || 'Customer Support Specialist'}
                              </div>
                            </div>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                fontSize: '11px',
                                fontWeight: 700,
                                padding: '3px 8px',
                                borderRadius: '9999px',
                                background: isAvail ? '#dcfce7' : '#fef3c7',
                                color: isAvail ? '#15803d' : '#b45309'
                              }}
                            >
                              {isAvail ? '🟢 AVAILABLE' : `🟡 ${(agent.status || 'BUSY').toUpperCase()}`}
                            </span>
                            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                              {agent.currentChatCount || 0}/{agent.maxConcurrentChats || 5} active chats
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="form-row-2col">
                <div className="form-field-group">
                  <label className="form-field-label">Issue Category</label>
                  <select
                    className="form-control-select"
                    value={issueCategory}
                    onChange={(e) => setIssueCategory(e.target.value)}
                  >
                    <option value="General Support">General Support</option>
                    <option value="Billing & Payments">Billing & Payments</option>
                    <option value="Technical Support">Technical Support</option>
                    <option value="Account Access">Account Access</option>
                  </select>
                </div>
              </div>

              <div className="form-field-group">
                <label className="form-field-label">Your Initial Message / Question (Optional)</label>
                <textarea
                  className="form-control-input"
                  rows="2"
                  placeholder="e.g. Hello, I need help with my account billing..."
                  value={initialInquiry}
                  onChange={(e) => setInitialInquiry(e.target.value)}
                />
              </div>

              <div className="modal-actions-clean">
                <button type="button" className="btn-secondary" onClick={() => setShowAgentModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={!selectedAgentId}>
                  🚀 Start Chat with {selectedAgentId || 'Specialist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerPortal;
