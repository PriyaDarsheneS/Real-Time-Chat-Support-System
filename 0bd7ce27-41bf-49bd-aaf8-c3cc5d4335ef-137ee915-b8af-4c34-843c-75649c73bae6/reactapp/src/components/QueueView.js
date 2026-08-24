import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { formatDateTime } from '../utils/dateUtils';

function QueueView({ onStartSessionFromQueue, currentUserId }) {
  const [queueItems, setQueueItems] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  // New queue item form state
  const [customerId, setCustomerId] = useState(currentUserId || '');
  const [priority, setPriority] = useState('NORMAL');
  const [issueCategory, setIssueCategory] = useState('Technical Support');
  const [initialMessage, setInitialMessage] = useState('');
  const [estimatedWaitTime, setEstimatedWaitTime] = useState(5);

  const showAlert = (msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(''), 3500);
  };

  const fetchQueue = useCallback(async () => {
    try {
      const data = await api.getAllQueueItems();
      if (Array.isArray(data)) {
        setQueueItems(data);
      }
    } catch (err) {
      console.warn('Error fetching queue items:', err);
    }
  }, []);

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 4000);
    return () => clearInterval(interval);
  }, [fetchQueue]);

  const handleCreateQueueItem = async (e) => {
    e.preventDefault();
    const cId = customerId.trim() || `cust_${Math.floor(100 + Math.random() * 900)}`;
    const payload = {
      customerId: cId,
      priority: priority,
      estimatedWaitTime: Number(estimatedWaitTime) || 5,
      status: 'WAITING',
      issueCategory: issueCategory,
      initialMessage: initialMessage.trim() || 'Customer requested live support assistance.'
    };

    try {
      const created = await api.createQueueItem(payload);
      setQueueItems((prev) => [created, ...prev]);
      setShowAddModal(false);
      setInitialMessage('');
      showAlert(`Customer ${cId} added to the queue successfully!`);
    } catch (err) {
      console.error('Failed to create queue item:', err);
      showAlert('Error adding customer to queue.');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.updateQueueStatus(id, status);
      setQueueItems((prev) =>
        prev.map((q) => (q.queueId === id || q.id === id ? { ...q, status } : q))
      );
      showAlert(`Queue ticket #${id} status changed to ${status}`);
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteQueueItem(id);
      setQueueItems((prev) => prev.filter((q) => (q.queueId || q.id) !== id));
      showAlert(`Queue ticket #${id} removed.`);
    } catch (err) {
      console.error('Failed to delete queue item:', err);
    }
  };

  const handlePromoteToSession = async (item) => {
    const qId = item.queueId || item.id;
    if (qId) {
      try {
        await api.updateQueueStatus(qId, 'ASSIGNED');
        setQueueItems((prev) =>
          prev.map((q) => (q.queueId === qId || q.id === qId ? { ...q, status: 'ASSIGNED' } : q))
        );
      } catch (e) {
        console.warn('Could not update queue item status:', e);
      }
    }

    if (onStartSessionFromQueue) {
      onStartSessionFromQueue(item);
    } else {
      showAlert(`Started live chat session for ${item.customerId}!`);
    }
  };

  const waitingItems = queueItems.filter((q) => (q.status || 'WAITING').toUpperCase() === 'WAITING');
  const assignedItems = queueItems.filter((q) => (q.status || '').toUpperCase() === 'ASSIGNED');
  const cancelledItems = queueItems.filter((q) => (q.status || '').toUpperCase() === 'CANCELLED');

  const filteredQueue = queueItems.filter((item) => {
    const status = (item.status || 'WAITING').toUpperCase();
    const matchesStatus = filterStatus === 'ALL' || status === filterStatus;
    const term = searchTerm.toLowerCase();
    const cId = String(item.customerId || '').toLowerCase();
    const cat = String(item.issueCategory || '').toLowerCase();
    const msg = String(item.initialMessage || '').toLowerCase();
    const matchesSearch = !term || cId.includes(term) || cat.includes(term) || msg.includes(term);
    return matchesStatus && matchesSearch;
  });

  const getPriorityBadgeClass = (p) => {
    switch (p?.toUpperCase()) {
      case 'URGENT':
        return 'queue-badge-urgent';
      case 'HIGH':
        return 'queue-badge-high';
      case 'NORMAL':
        return 'queue-badge-normal';
      case 'LOW':
      default:
        return 'queue-badge-low';
    }
  };

  return (
    <div className="section-container queue-view-page">
      {/* Toast Alert */}
      {alertMsg && (
        <div className="toast-notification">
          <span>🔔 {alertMsg}</span>
          <button onClick={() => setAlertMsg('')}>✕</button>
        </div>
      )}

      {/* Top Banner / Hero */}
      <div className="queue-hero-card">
        <div className="queue-hero-info">
          <div className="queue-badge-header">
            <span className="queue-live-pulse"></span>
            <span className="queue-live-tag">LIVE DISPATCH MONITOR</span>
          </div>
          <h2>⏳ Live Customer Queue</h2>
          <p className="queue-hero-sub">
            Real-time inbound customer inquiries waiting for agent assignment. Manage priority queues, dispatch conversations, and route tickets.
          </p>
        </div>

        <div className="queue-hero-actions">
          <button className="btn-secondary" onClick={fetchQueue} title="Refresh Queue">
            ↻ Sync Queue
          </button>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            + Join / Add to Queue
          </button>
        </div>
      </div>

      {/* KPI Stats Summary Cards */}
      <div className="queue-kpi-grid">
        <div
          className={`queue-kpi-card ${filterStatus === 'ALL' ? 'active-filter' : ''}`}
          onClick={() => setFilterStatus('ALL')}
        >
          <div className="queue-kpi-icon blue">📋</div>
          <div className="queue-kpi-details">
            <span className="queue-kpi-label">Total Inbound</span>
            <span className="queue-kpi-num">{queueItems.length}</span>
            <span className="queue-kpi-sub">All tickets</span>
          </div>
        </div>

        <div
          className={`queue-kpi-card ${filterStatus === 'WAITING' ? 'active-filter' : ''}`}
          onClick={() => setFilterStatus('WAITING')}
        >
          <div className="queue-kpi-icon amber">⏳</div>
          <div className="queue-kpi-details">
            <span className="queue-kpi-label">Waiting for Agent</span>
            <span className="queue-kpi-num">{waitingItems.length}</span>
            <span className="queue-kpi-sub">{waitingItems.length > 0 ? '⚠️ Inbound waiting' : '✓ Queue clear'}</span>
          </div>
        </div>

        <div
          className={`queue-kpi-card ${filterStatus === 'ASSIGNED' ? 'active-filter' : ''}`}
          onClick={() => setFilterStatus('ASSIGNED')}
        >
          <div className="queue-kpi-icon green">✅</div>
          <div className="queue-kpi-details">
            <span className="queue-kpi-label">Connected / Assigned</span>
            <span className="queue-kpi-num">{assignedItems.length}</span>
            <span className="queue-kpi-sub">In live session</span>
          </div>
        </div>

        <div
          className={`queue-kpi-card ${filterStatus === 'CANCELLED' ? 'active-filter' : ''}`}
          onClick={() => setFilterStatus('CANCELLED')}
        >
          <div className="queue-kpi-icon slate">✕</div>
          <div className="queue-kpi-details">
            <span className="queue-kpi-label">Cancelled / Closed</span>
            <span className="queue-kpi-num">{cancelledItems.length}</span>
            <span className="queue-kpi-sub">Archived</span>
          </div>
        </div>
      </div>

      {/* Main Queue Management Container */}
      <div className="queue-table-card">
        {/* Table & Filter Bar */}
        <div className="queue-filter-bar">
          <div className="queue-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="queue-search-input"
              placeholder="Search by customer, issue category, or message..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="queue-filter-controls">
            <div className="filter-pill-group">
              <button
                className={`filter-pill ${filterStatus === 'ALL' ? 'active' : ''}`}
                onClick={() => setFilterStatus('ALL')}
              >
                All ({queueItems.length})
              </button>
              <button
                className={`filter-pill ${filterStatus === 'WAITING' ? 'active' : ''}`}
                onClick={() => setFilterStatus('WAITING')}
              >
                ⏳ Waiting ({waitingItems.length})
              </button>
              <button
                className={`filter-pill ${filterStatus === 'ASSIGNED' ? 'active' : ''}`}
                onClick={() => setFilterStatus('ASSIGNED')}
              >
                ✅ Assigned ({assignedItems.length})
              </button>
              <button
                className={`filter-pill ${filterStatus === 'CANCELLED' ? 'active' : ''}`}
                onClick={() => setFilterStatus('CANCELLED')}
              >
                ✕ Cancelled ({cancelledItems.length})
              </button>
            </div>

            {/* View Mode Toggle */}
            <div className="view-mode-toggle">
              <button
                className={`btn-view-toggle ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
                title="Card Grid View"
              >
                🎴 Cards
              </button>
              <button
                className={`btn-view-toggle ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Table List View"
              >
                📋 Table
              </button>
            </div>
          </div>
        </div>

        {/* Queue Items Content */}
        {filteredQueue.length === 0 ? (
          <div className="queue-empty-state">
            <div className="empty-state-icon">🎉</div>
            <h3>The Support Queue is Clear</h3>
            <p>
              {filterStatus !== 'ALL'
                ? `No queue items found with status '${filterStatus}'.`
                : 'No customers are waiting in the queue. New inbound requests will appear here automatically in real time.'}
            </p>
            <button className="btn-primary-sm" onClick={() => setShowAddModal(true)} style={{ marginTop: '12px' }}>
              + Add Customer to Queue
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="queue-cards-grid">
            {filteredQueue.map((item) => {
              const qId = item.queueId || item.id;
              const isWaiting = (item.status || 'WAITING').toUpperCase() === 'WAITING';
              const p = item.priority || 'NORMAL';

              return (
                <div key={qId} className={`queue-card-item ${isWaiting ? 'waiting-pulse' : ''}`}>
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

                    <div className="queue-badges-box">
                      <span className={`queue-priority-badge ${getPriorityBadgeClass(p)}`}>
                        {p}
                      </span>
                      <span className={`queue-status-tag status-${(item.status || 'WAITING').toLowerCase()}`}>
                        {item.status || 'WAITING'}
                      </span>
                    </div>
                  </div>

                  <div className="queue-card-body">
                    <div className="queue-meta-row">
                      <span className="queue-category-pill">
                        🏷️ {item.issueCategory || 'General Support'}
                      </span>
                      <span className="queue-wait-estimate">
                        ⏱️ ~{item.estimatedWaitTime || 5}m wait
                      </span>
                    </div>

                    <div className="queue-inquiry-box">
                      <p>{item.initialMessage || 'Customer requested support connection.'}</p>
                    </div>

                    <div className="queue-time-footer">
                      <small>
                        Queued at: {formatDateTime(item.queueTime, 'Just now')}
                      </small>
                    </div>
                  </div>

                  <div className="queue-card-actions">
                    {isWaiting ? (
                      <button
                        className="btn-queue-accept"
                        onClick={() => handlePromoteToSession(item)}
                        title="Accept chat and start active conversation"
                      >
                        ⚡ Accept & Start Chat →
                      </button>
                    ) : (
                      <button
                        className="btn-queue-view"
                        onClick={() => handlePromoteToSession(item)}
                      >
                        👁️ View Conversation
                      </button>
                    )}

                    {isWaiting && (
                      <button
                        className="btn-queue-cancel"
                        onClick={() => handleUpdateStatus(qId, 'CANCELLED')}
                        title="Cancel queue item"
                      >
                        ✕
                      </button>
                    )}

                    <button
                      className="btn-queue-delete"
                      onClick={() => handleDelete(qId)}
                      title="Delete queue record"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="enterprise-table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Customer</th>
                  <th>Priority</th>
                  <th>Category</th>
                  <th>Inquiry Description</th>
                  <th>Est. Wait</th>
                  <th>Status</th>
                  <th>Queued At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQueue.map((item) => {
                  const qId = item.queueId || item.id;
                  const isWaiting = (item.status || 'WAITING').toUpperCase() === 'WAITING';
                  const p = item.priority || 'NORMAL';

                  return (
                    <tr key={qId}>
                      <td>
                        <strong>#{qId}</strong>
                      </td>
                      <td>
                        <span className="user-id-cell">{item.customerId}</span>
                      </td>
                      <td>
                        <span className={`queue-priority-badge ${getPriorityBadgeClass(p)}`}>
                          {p}
                        </span>
                      </td>
                      <td>
                        <span className="tag-badge">{item.issueCategory || 'General'}</span>
                      </td>
                      <td style={{ maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.initialMessage || '—'}
                      </td>
                      <td>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>
                          ⏱️ ~{item.estimatedWaitTime || 5} min
                        </span>
                      </td>
                      <td>
                        <span className={`status-dot-badge status-${(item.status || 'WAITING').toLowerCase()}`}>
                          {item.status || 'WAITING'}
                        </span>
                      </td>
                      <td>
                        {formatDateTime(item.queueTime, 'Just now')}
                      </td>
                      <td>
                        <div className="action-buttons">
                          {isWaiting && (
                            <button
                              className="btn-primary-sm"
                              onClick={() => handlePromoteToSession(item)}
                              title="Assign agent and start active chat session"
                            >
                              ⚡ Start Chat
                            </button>
                          )}
                          {isWaiting && (
                            <button
                              className="btn-table-action btn-close"
                              onClick={() => handleUpdateStatus(qId, 'CANCELLED')}
                              title="Cancel Queue Item"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            className="btn-table-action btn-close"
                            onClick={() => handleDelete(qId)}
                            title="Delete Queue Record"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for Adding Customer to Queue */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-content-clean" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header-clean">
              <div>
                <h3>➕ Join / Add to Support Queue</h3>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                  Create an inbound waiting ticket for agent dispatch.
                </p>
              </div>
              <button className="btn-modal-close" onClick={() => setShowAddModal(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateQueueItem} className="modal-form-clean">
              <div className="form-field-group">
                <label className="form-field-label">Customer Identifier</label>
                <input
                  type="text"
                  className="form-control-input"
                  placeholder="e.g. customer_alex (leave blank to auto-generate)"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                />
              </div>

              <div className="form-row-2col">
                <div className="form-field-group">
                  <label className="form-field-label">Priority</label>
                  <select
                    className="form-control-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="LOW">Low Priority</option>
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High Priority</option>
                    <option value="URGENT">Urgent (Immediate)</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label className="form-field-label">Estimated Wait (Minutes)</label>
                  <input
                    type="number"
                    className="form-control-input"
                    min="1"
                    max="60"
                    value={estimatedWaitTime}
                    onChange={(e) => setEstimatedWaitTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field-group">
                <label className="form-field-label">Issue Category</label>
                <select
                  className="form-control-select"
                  value={issueCategory}
                  onChange={(e) => setIssueCategory(e.target.value)}
                >
                  <option value="Technical Support">Technical Support</option>
                  <option value="Billing Issue">Billing & Invoices</option>
                  <option value="Account Access">Account & Security</option>
                  <option value="General Inquiry">General Inbound</option>
                </select>
              </div>

              <div className="form-field-group">
                <label className="form-field-label">Inquiry Details</label>
                <textarea
                  className="form-control-input"
                  rows="3"
                  placeholder="Describe customer issue or initial question..."
                  value={initialMessage}
                  onChange={(e) => setInitialMessage(e.target.value)}
                />
              </div>

              <div className="modal-actions-clean">
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  ⚡ Submit to Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default QueueView;
