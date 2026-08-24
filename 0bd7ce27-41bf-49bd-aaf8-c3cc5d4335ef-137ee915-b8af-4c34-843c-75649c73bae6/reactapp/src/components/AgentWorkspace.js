import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from '../utils/api';
import ChatWindow from './ChatWindow';
import { formatTime } from '../utils/dateUtils';

function AgentWorkspace({ currentUser }) {
  const agentId = currentUser?.username || 'agent_sarah';

  const [availabilityStatus, setAvailabilityStatus] = useState('AVAILABLE');
  const [queueItems, setQueueItems] = useState([]);
  const [assignedSessions, setAssignedSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [activeTab, setActiveTab] = useState('chats'); // 'chats' | 'queue' | 'history'
  const [toast, setToast] = useState('');

  const activeSessionRef = useRef(activeSession);
  activeSessionRef.current = activeSession;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  // Fetch Agent availability status
  const fetchAvailability = useCallback(async () => {
    try {
      const avail = await api.getAvailability(agentId);
      if (avail && avail.status) {
        setAvailabilityStatus(avail.status.toUpperCase());
      }
    } catch (err) {
      console.warn('Error fetching availability:', err);
    }
  }, [agentId]);

  // Fetch Queue and Assigned Sessions
  const fetchWorkspaceData = useCallback(async () => {
    try {
      const [queueData, sessionData] = await Promise.all([
        api.getAllQueueItems().catch(() => []),
        api.getAllSessions().catch(() => [])
      ]);

      if (Array.isArray(queueData)) {
        setQueueItems(queueData.filter(q => q.status === 'WAITING'));
      }

      if (Array.isArray(sessionData)) {
        // Filter sessions assigned to this agent or relevant
        const mySessions = sessionData.filter(
          s => String(s.agentId || '').toLowerCase() === agentId.toLowerCase()
        );
        setAssignedSessions(mySessions);

        const currentActive = activeSessionRef.current;
        if (!currentActive && mySessions.length > 0) {
          const live = mySessions.find(s => s.status === 'ACTIVE' || s.status === 'CONNECTED');
          if (live) {
            setActiveSession(live);
          } else {
            setActiveSession(mySessions[0]);
          }
        } else if (currentActive) {
          const updated = mySessions.find(
            s => (s.sessionId || s.id) === (currentActive.sessionId || currentActive.id)
          );
          if (updated && updated.status !== currentActive.status) {
            setActiveSession(updated);
          }
        }
      }
    } catch (err) {
      console.warn('Error loading agent workspace data:', err);
    }
  }, [agentId]);

  useEffect(() => {
    fetchAvailability();
    fetchWorkspaceData();
    const interval = setInterval(fetchWorkspaceData, 3500);
    return () => clearInterval(interval);
  }, [fetchAvailability, fetchWorkspaceData]);

  // Toggle Availability Status
  const handleStatusChange = async (newStatus) => {
    try {
      setAvailabilityStatus(newStatus);
      await api.updateAgentStatusDirect(agentId, newStatus);
      showToast(`Your status is now ${newStatus}`);
    } catch (err) {
      console.error('Error updating status:', err);
      try {
        await api.createAvailability({
          agentId: agentId,
          status: newStatus,
          maxConcurrentChats: 5,
          currentChatCount: assignedSessions.filter(s => s.status === 'ACTIVE').length
        });
      } catch (e) {}
    }
  };

  // Accept / Claim customer from Queue
  const handleClaimCustomer = async (item) => {
    try {
      const qId = item.queueId || item.id;
      await api.updateQueueStatus(qId, 'ASSIGNED');

      const newSession = await api.createSession({
        customerId: item.customerId || 'Customer',
        agentId: agentId,
        status: 'ACTIVE',
        priority: item.priority || 'NORMAL',
        tags: item.tags || 'Inbound Customer Inquiry'
      });

      setActiveSession(newSession);
      setActiveTab('chats');
      showToast(`Connected with customer ${item.customerId}!`);
      await fetchWorkspaceData();
    } catch (err) {
      console.error('Error claiming customer:', err);
      showToast('Could not claim queue ticket. Please try again.');
    }
  };

  const handleEndChat = async () => {
    if (!activeSession) return;
    try {
      const sId = activeSession.sessionId || activeSession.id;
      await api.closeSession(sId);
      showToast(`Session #${sId} marked as resolved.`);
      setActiveSession(prev => prev ? { ...prev, status: 'CLOSED' } : null);
      await fetchWorkspaceData();
    } catch (err) {
      console.error('Error closing session:', err);
    }
  };

  const liveSessions = assignedSessions.filter(s => s.status === 'ACTIVE' || s.status === 'CONNECTED');
  const pastSessions = assignedSessions.filter(s => s.status === 'CLOSED');

  return (
    <div className="portal-layout agent-workspace">
      {/* Toast Alert */}
      {toast && (
        <div className="portal-toast-banner">
          <span>🔔 {toast}</span>
          <button onClick={() => setToast('')}>✕</button>
        </div>
      )}

      {/* Top Agent Control Bar */}
      <div className="agent-control-header">
        <div className="agent-identity-box">
          <span className="agent-avatar-badge">🎧</span>
          <div>
            <h3>Agent Workspace: {agentId}</h3>
            <span className="agent-badge-tag">Tier 1 Support Specialist • Real-Time Console</span>
          </div>
        </div>

        {/* Live Availability Status Switcher */}
        <div className="availability-status-controls">
          <span className="status-control-label">Your Live Availability:</span>
          <div className="status-button-group">
            <button
              className={`btn-status-toggle available ${availabilityStatus === 'AVAILABLE' ? 'active' : ''}`}
              onClick={() => handleStatusChange('AVAILABLE')}
            >
              🟢 Available
            </button>
            <button
              className={`btn-status-toggle busy ${availabilityStatus === 'BUSY' ? 'active' : ''}`}
              onClick={() => handleStatusChange('BUSY')}
            >
              🟡 Busy
            </button>
            <button
              className={`btn-status-toggle break ${availabilityStatus === 'BREAK' ? 'active' : ''}`}
              onClick={() => handleStatusChange('BREAK')}
            >
              🟠 Break
            </button>
            <button
              className={`btn-status-toggle offline ${availabilityStatus === 'OFFLINE' ? 'active' : ''}`}
              onClick={() => handleStatusChange('OFFLINE')}
            >
              ⚫ Offline
            </button>
          </div>
        </div>
      </div>

      {/* Workspace Main Area */}
      <div className="portal-content-grid">
        
        {/* Left Sidebar: Active Chats & Queue Summary */}
        <div className="portal-sidebar-panel">
          <div className="sidebar-nav-tabs">
            <button
              className={`sidebar-tab ${activeTab === 'chats' ? 'active' : ''}`}
              onClick={() => setActiveTab('chats')}
            >
              💬 Assigned ({liveSessions.length})
            </button>
            <button
              className={`sidebar-tab ${activeTab === 'queue' ? 'active' : ''}`}
              onClick={() => setActiveTab('queue')}
            >
              ⏳ Live Queue ({queueItems.length})
            </button>
            <button
              className={`sidebar-tab ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              📜 History ({pastSessions.length})
            </button>
          </div>

          {activeTab === 'queue' ? (
            <div className="sidebar-queue-list">
              <div className="list-section-header">Waiting Customers ({queueItems.length})</div>
              {queueItems.length === 0 ? (
                <div className="empty-sidebar-box">
                  <p>Queue is currently clear. No customers waiting.</p>
                </div>
              ) : (
                queueItems.map((item) => {
                  const qId = item.queueId || item.id;
                  return (
                    <div key={qId} className="queue-item-card">
                      <div className="queue-card-header">
                        <strong>👤 {item.customerId}</strong>
                        <span className={`badge-pill priority-${(item.priority || 'NORMAL').toLowerCase()}`}>
                          {item.priority || 'NORMAL'}
                        </span>
                      </div>
                      <p className="queue-card-sub">Wait Ticket #{qId} • In Queue</p>
                      <button
                        className="btn-claim-customer"
                        onClick={() => handleClaimCustomer(item)}
                      >
                        ⚡ Accept Chat →
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="sidebar-sessions-list">
              <div className="list-section-header">
                {activeTab === 'history' ? 'Resolved Past Conversations' : 'Your In-Progress Chats'}
              </div>
              {(activeTab === 'history' ? pastSessions : assignedSessions).length === 0 ? (
                <div className="empty-sidebar-box">
                  <p>No conversations in this list.</p>
                </div>
              ) : (
                (activeTab === 'history' ? pastSessions : assignedSessions).map((s) => {
                  const sId = s.sessionId || s.id;
                  const isSelected = activeSession && (activeSession.sessionId || activeSession.id) === sId;
                  const isLive = s.status === 'ACTIVE' || s.status === 'CONNECTED';

                  return (
                    <div
                      key={sId}
                      className={`session-card-compact ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        setActiveSession(s);
                        setActiveTab('chats');
                      }}
                    >
                      <div className="session-card-top">
                        <span className="session-agent-name">👤 {s.customerId || s.userId || 'Customer'}</span>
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
          )}
        </div>

        {/* Right Main Panel: Chat Window or Views */}
        <div className="portal-main-panel">
          {activeTab === 'queue' && !activeSession ? (
            <div className="queue-management-panel">
              <div className="card-header-clean">
                <div>
                  <h3 style={{ margin: 0 }}>⏳ Inbound Support Live Queue</h3>
                  <p style={{ color: '#64748b', fontSize: '13px', margin: '3px 0 0' }}>
                    Customer inquiries awaiting specialist assignment. Click 'Accept Chat' to claim a ticket.
                  </p>
                </div>
                <span className="badge-pill" style={{ background: '#eff6ff', color: '#1d72f2', borderColor: '#bfdbfe' }}>
                  {queueItems.length} Waiting
                </span>
              </div>

              {queueItems.length === 0 ? (
                <div className="queue-empty-state">
                  <div className="empty-state-icon">🎉</div>
                  <h3>Queue is Clear</h3>
                  <p>There are no customer inquiries waiting in the queue at the moment.</p>
                </div>
              ) : (
                <div className="queue-cards-grid" style={{ marginTop: '16px' }}>
                  {queueItems.map((item) => {
                    const qId = item.queueId || item.id;
                    const p = (item.priority || 'NORMAL').toUpperCase();
                    const badgeClass =
                      p === 'URGENT' ? 'queue-badge-urgent' : p === 'HIGH' ? 'queue-badge-high' : 'queue-badge-normal';

                    return (
                      <div key={qId} className="queue-card-item waiting-pulse">
                        <div className="queue-card-header">
                          <div className="queue-user-box">
                            <div className="queue-avatar">
                              {String(item.customerId || 'C').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <strong className="queue-customer-name">{item.customerId || 'Customer'}</strong>
                              <span className="queue-ticket-id">Ticket #{qId}</span>
                            </div>
                          </div>
                          <span className={`queue-priority-badge ${badgeClass}`}>
                            {p}
                          </span>
                        </div>

                        <div className="queue-card-body">
                          <div className="queue-meta-row">
                            <span className="queue-category-pill">
                              🏷️ {item.issueCategory || 'Inbound Inquiry'}
                            </span>
                            <span className="queue-wait-estimate">
                              ⏱️ ~{item.estimatedWaitTime || 5}m wait
                            </span>
                          </div>

                          <div className="queue-inquiry-box">
                            <p>{item.initialMessage || 'Customer requested live assistance.'}</p>
                          </div>
                        </div>

                        <div className="queue-card-actions">
                          <button
                            className="btn-queue-accept"
                            onClick={() => handleClaimCustomer(item)}
                          >
                            ⚡ Accept Chat & Reply →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeSession ? (
            <ChatWindow
              key={activeSession.sessionId || activeSession.id}
              session={activeSession}
              myId={agentId}
              onEndChat={handleEndChat}
              apiBaseUrl="http://localhost:8080/api"
            />
          ) : (
            <div className="no-chat-selected-card">
              <div className="no-chat-icon">🎧</div>
              <h3>Ready for Next Customer</h3>
              <p>Your availability is set to <strong>{availabilityStatus}</strong>. Select a conversation from the left or accept waiting customers from the live queue.</p>
              {queueItems.length > 0 && (
                <button
                  className="btn-primary"
                  onClick={() => handleClaimCustomer(queueItems[0])}
                  style={{ marginTop: '16px' }}
                >
                  ⚡ Claim Next Waiting Customer ({queueItems[0].customerId})
                </button>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default AgentWorkspace;
