import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { formatDateTime } from '../utils/dateUtils';

function NotificationsView({ currentUserId }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterRead, setFilterRead] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');

  // Form state
  const [targetUserId, setTargetUserId] = useState(currentUserId || 'all');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('INFO');
  const [priority, setPriority] = useState(1);

  const showAlert = (msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(''), 3500);
  };

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getAllNotifications();
      if (Array.isArray(data)) {
        setNotifications(data);
      }
    } catch (err) {
      console.warn('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 4000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const payload = {
      notificationId: `NOTIF_${Date.now()}`,
      userId: targetUserId.trim() || 'all',
      message: message.trim(),
      type: type,
      priority: Number(priority) || 1,
      isRead: false
    };

    try {
      const created = await api.createNotification(payload);
      setNotifications((prev) => [created, ...prev]);
      setShowComposeModal(false);
      setMessage('');
      showAlert('Notification dispatched and recorded in database!');
    } catch (err) {
      console.error('Error creating notification:', err);
      showAlert('Failed to send notification.');
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id || n.notificationId === id ? { ...n, isRead: true } : n))
      );
      showAlert(`Notification marked as read.`);
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => (n.id || n.notificationId) !== id));
      showAlert(`Notification deleted.`);
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const readCount = notifications.filter((n) => Boolean(n.isRead)).length;
  const alertCount = notifications.filter((n) => (n.type || '').toUpperCase() === 'ALERT').length;

  const filteredNotifications = notifications.filter((n) => {
    const isRead = Boolean(n.isRead);
    const matchesRead =
      filterRead === 'ALL'
        ? true
        : filterRead === 'UNREAD'
        ? !isRead
        : isRead;

    const term = searchTerm.toLowerCase();
    const uId = String(n.userId || '').toLowerCase();
    const msg = String(n.message || '').toLowerCase();
    const matchesSearch = !term || uId.includes(term) || msg.includes(term);

    return matchesRead && matchesSearch;
  });

  return (
    <div className="queue-management-panel" style={{ padding: '24px 28px' }}>
      {/* Toast Alert */}
      {alertMsg && (
        <div className="toast-notification">
          <span>🔔 {alertMsg}</span>
          <button onClick={() => setAlertMsg('')}>✕</button>
        </div>
      )}

      {/* Hero Header */}
      <div className="card-header-clean" style={{ flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px' }}>
        <div>
          <div className="queue-badge-header" style={{ marginBottom: '6px' }}>
            <span className="queue-live-pulse"></span>
            <span className="queue-live-tag">SYSTEM ALERTS & INBOX</span>
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', margin: '4px 0' }}>
            🔔 Notification Center ({notifications.length})
          </h2>
          <p style={{ color: '#64748b', fontSize: '13.5px', margin: 0 }}>
            Broadcast announcements, session requests, and system alerts mapped to <code>Notification</code> table.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button className="btn-secondary" onClick={fetchNotifications} title="Refresh Alerts">
            ↻ Refresh
          </button>
          <button className="btn-primary" onClick={() => setShowComposeModal(true)}>
            + Send Notification
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="queue-kpi-grid" style={{ marginTop: '4px' }}>
        <div
          className={`queue-kpi-card ${filterRead === 'ALL' ? 'active-filter' : ''}`}
          onClick={() => setFilterRead('ALL')}
        >
          <div className="queue-kpi-icon blue">🔔</div>
          <div className="queue-kpi-details">
            <span className="queue-kpi-label">Total Alerts</span>
            <span className="queue-kpi-num">{notifications.length}</span>
            <span className="queue-kpi-sub">All messages</span>
          </div>
        </div>

        <div
          className={`queue-kpi-card ${filterRead === 'UNREAD' ? 'active-filter' : ''}`}
          onClick={() => setFilterRead('UNREAD')}
        >
          <div className="queue-kpi-icon amber">✉️</div>
          <div className="queue-kpi-details">
            <span className="queue-kpi-label">Unread</span>
            <span className="queue-kpi-num">{unreadCount}</span>
            <span className="queue-kpi-sub">{unreadCount > 0 ? '● Action required' : '✓ All read'}</span>
          </div>
        </div>

        <div
          className={`queue-kpi-card ${filterRead === 'READ' ? 'active-filter' : ''}`}
          onClick={() => setFilterRead('READ')}
        >
          <div className="queue-kpi-icon green">✓✓</div>
          <div className="queue-kpi-details">
            <span className="queue-kpi-label">Read / Acknowledged</span>
            <span className="queue-kpi-num">{readCount}</span>
            <span className="queue-kpi-sub">Archived</span>
          </div>
        </div>

        <div className="queue-kpi-card">
          <div className="queue-kpi-icon slate">⚠️</div>
          <div className="queue-kpi-details">
            <span className="queue-kpi-label">System Warnings</span>
            <span className="queue-kpi-num">{alertCount}</span>
            <span className="queue-kpi-sub">Priority alerts</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="queue-filter-bar" style={{ marginTop: '6px' }}>
        <div className="queue-search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="queue-search-input"
            placeholder="Search alerts by recipient or message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-pill-group">
          <button
            className={`filter-pill ${filterRead === 'ALL' ? 'active' : ''}`}
            onClick={() => setFilterRead('ALL')}
          >
            All ({notifications.length})
          </button>
          <button
            className={`filter-pill ${filterRead === 'UNREAD' ? 'active' : ''}`}
            onClick={() => setFilterRead('UNREAD')}
          >
            ✉️ Unread ({unreadCount})
          </button>
          <button
            className={`filter-pill ${filterRead === 'READ' ? 'active' : ''}`}
            onClick={() => setFilterRead('READ')}
          >
            ✓✓ Read ({readCount})
          </button>
        </div>
      </div>

      {/* Notifications Content */}
      {loading && notifications.length === 0 ? (
        <div className="queue-empty-state">
          <p>Loading notifications...</p>
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="queue-empty-state">
          <div className="empty-state-icon">🎉</div>
          <h3>Inbox is Clear</h3>
          <p>No notifications match your current filter.</p>
        </div>
      ) : (
        <div className="queue-cards-grid" style={{ marginTop: '10px' }}>
          {filteredNotifications.map((item) => {
            const nId = item.id || item.notificationId;
            const isRead = Boolean(item.isRead);

            return (
              <div
                key={nId}
                className="queue-card-item"
                style={{
                  borderLeft: isRead ? '1px solid #e2e8f0' : '4px solid #1d72f2',
                  background: isRead ? '#ffffff' : '#f8fbff'
                }}
              >
                <div className="queue-card-header">
                  <div className="queue-user-box">
                    <div className="queue-avatar" style={{ background: isRead ? '#f1f5f9' : '#eff6ff' }}>
                      {item.type === 'ALERT' ? '⚠️' : item.type === 'SESSION_INVITE' ? '💬' : '🔔'}
                    </div>
                    <div>
                      <strong className="queue-customer-name">To: {item.userId || 'All Users'}</strong>
                      <span className="queue-ticket-id">Alert #{nId}</span>
                    </div>
                  </div>

                  <div className="queue-badges-box">
                    <span className={`status-pill ${isRead ? 'status-closed' : 'status-active'}`}>
                      {isRead ? '✓ READ' : '● UNREAD'}
                    </span>
                  </div>
                </div>

                <div className="queue-card-body">
                  <div className="queue-meta-row">
                    <span className="queue-category-pill">
                      🏷️ {item.type || 'INFO'}
                    </span>
                    <span className="queue-wait-estimate">
                      Priority Level {item.priority || 1}
                    </span>
                  </div>

                  <div className="queue-inquiry-box" style={{ background: isRead ? '#f8fafc' : '#ffffff' }}>
                    <p style={{ fontWeight: isRead ? 400 : 600 }}>{item.message}</p>
                  </div>

                  <div className="queue-time-footer">
                    <small>Received: {formatDateTime(item.createdDate, 'Just now')}</small>
                  </div>
                </div>

                <div className="queue-card-actions">
                  {!isRead && (
                    <button
                      className="btn-queue-accept"
                      onClick={() => handleMarkAsRead(nId)}
                    >
                      ✓ Mark as Read
                    </button>
                  )}
                  <button
                    className="btn-queue-delete"
                    onClick={() => handleDelete(nId)}
                    title="Delete notification"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal for Composing Notification */}
      {showComposeModal && (
        <div className="modal-backdrop" onClick={() => setShowComposeModal(false)}>
          <div className="modal-content-clean" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header-clean">
              <div>
                <h3>📢 Broadcast / Send Notification</h3>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                  Sends an alert and persists it in the Notification table.
                </p>
              </div>
              <button className="btn-modal-close" onClick={() => setShowComposeModal(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSendNotification} className="modal-form-clean">
              <div className="form-field-group">
                <label className="form-field-label">Recipient</label>
                <select
                  className="form-control-select"
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                >
                  <option value="all">📢 All Users (System Broadcast)</option>
                  <option value="admin">🛡️ Admin Team (admin)</option>
                  <option value="agent_sarah">🎧 Support Specialist (agent_sarah)</option>
                  <option value="customer">👤 Customer (customer)</option>
                </select>
                <span style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                  ✓ Sender: <strong>{currentUserId || 'Logged-in User'}</strong> (Auto-attached)
                </span>
              </div>

              <div className="form-row-2col">
                <div className="form-field-group">
                  <label className="form-field-label">Type</label>
                  <select
                    className="form-control-select"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="INFO">Information</option>
                    <option value="ALERT">Alert / Warning</option>
                    <option value="SESSION_INVITE">Session Invite</option>
                    <option value="SYSTEM">System Broadcast</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label className="form-field-label">Priority</label>
                  <select
                    className="form-control-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="1">1 - Normal</option>
                    <option value="2">2 - Medium</option>
                    <option value="3">3 - High</option>
                    <option value="5">5 - Critical</option>
                  </select>
                </div>
              </div>

              <div className="form-field-group">
                <label className="form-field-label">Notification Message</label>
                <textarea
                  className="form-control-input"
                  rows="3"
                  placeholder="Type alert announcement..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              <div className="modal-actions-clean">
                <button type="button" className="btn-secondary" onClick={() => setShowComposeModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  📢 Dispatch Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationsView;
