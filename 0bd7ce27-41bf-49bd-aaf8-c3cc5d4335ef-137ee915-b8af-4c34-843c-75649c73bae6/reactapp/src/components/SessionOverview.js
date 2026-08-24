import React, { useState } from 'react';
import './SessionOverview.css';
import { formatDateTime } from '../utils/dateUtils';

function SessionOverview({ sessions = [], onSelectSession, onCloseSession, onDeleteSession }) {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const stats = {
    total: sessions.length,
    active: sessions.filter(
      (s) => s.status === 'CONNECTED' || s.status === 'ACTIVE'
    ).length,
    waiting: sessions.filter((s) => s.status === 'WAITING').length,
    closed: sessions.filter((s) => s.status === 'CLOSED').length
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'CONNECTED':
      case 'ACTIVE':
        return '#4caf50';
      case 'WAITING':
        return '#ff9800';
      case 'CLOSED':
        return '#f44336';
      default:
        return '#999';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toUpperCase()) {
      case 'URGENT':
        return '#e53935';
      case 'HIGH':
        return '#fb8c00';
      case 'NORMAL':
        return '#1e88e5';
      case 'LOW':
        return '#757575';
      default:
        return '#5c6bc0';
    }
  };

  const filteredSessions = sessions.filter((session) => {
    const status = session.status?.toUpperCase() || '';
    const matchesFilter =
      filterStatus === 'ALL'
        ? true
        : filterStatus === 'ACTIVE'
        ? status === 'ACTIVE' || status === 'CONNECTED'
        : status === filterStatus;

    const term = searchTerm.toLowerCase();
    const idStr = String(session.id || session.sessionId || '');
    const userStr = String(session.customerId || session.userId || '').toLowerCase();
    const agentStr = String(session.agentId || '').toLowerCase();
    const tagsStr = String(session.tags || '').toLowerCase();

    const matchesSearch =
      !term ||
      idStr.includes(term) ||
      userStr.includes(term) ||
      agentStr.includes(term) ||
      tagsStr.includes(term);

    return matchesFilter && matchesSearch;
  });

  const formatDuration = (session) => {
    const start = new Date(session.startTime || session.createdDate);
    const end = session.endTime || session.closedDate ? new Date(session.endTime || session.closedDate) : null;
    if (isNaN(start.getTime())) return 'N/A';
    if (!end || isNaN(end.getTime())) return 'Active';
    const seconds = Math.max(0, Math.round((end - start) / 1000));
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remSeconds = seconds % 60;
    return `${minutes}m ${remSeconds}s`;
  };

  const formatDate = (dateStr) => {
    return formatDateTime(dateStr, 'N/A');
  };

  return (
    <div className="overview-container">
      <div className="stats-grid">
        <div className="stat-card" onClick={() => setFilterStatus('ALL')}>
          <div className="stat-icon" style={{ background: '#667eea' }}>
            📊
          </div>
          <div className="stat-info">
            <h3>Total Sessions</h3>
            <p className="stat-number">{stats.total}</p>
          </div>
        </div>

        <div className="stat-card" onClick={() => setFilterStatus('ACTIVE')}>
          <div className="stat-icon" style={{ background: '#4caf50' }}>
            ✅
          </div>
          <div className="stat-info">
            <h3>Active</h3>
            <p className="stat-number">{stats.active}</p>
          </div>
        </div>

        <div className="stat-card" onClick={() => setFilterStatus('WAITING')}>
          <div className="stat-icon" style={{ background: '#ff9800' }}>
            ⏳
          </div>
          <div className="stat-info">
            <h3>Waiting</h3>
            <p className="stat-number">{stats.waiting}</p>
          </div>
        </div>

        <div className="stat-card" onClick={() => setFilterStatus('CLOSED')}>
          <div className="stat-icon" style={{ background: '#f44336' }}>
            ✕
          </div>
          <div className="stat-info">
            <h3>Closed</h3>
            <p className="stat-number">{stats.closed}</p>
          </div>
        </div>
      </div>

      <div className="sessions-table-container">
        <div className="table-controls-header">
          <h2>All Sessions ({filteredSessions.length})</h2>
          <div className="table-filters">
            <input
              type="text"
              className="search-input"
              placeholder="Search by ID, User, Agent, Tag..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="filter-pill-group">
              {['ALL', 'ACTIVE', 'WAITING', 'CLOSED'].map((tab) => (
                <button
                  key={tab}
                  className={`filter-pill ${filterStatus === tab ? 'active' : ''}`}
                  onClick={() => setFilterStatus(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <p className="no-data">No sessions found matching current filter</p>
        ) : (
          <div className="table-wrapper">
            <table className="sessions-table">
              <thead>
                <tr>
                  <th>Session ID</th>
                  <th>Customer / User</th>
                  <th>Agent</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Duration</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map((session) => {
                  const sId = session.id || session.sessionId;
                  const cId = session.customerId || session.userId || `user_${sId}`;
                  const aId = session.agentId || 'Unassigned';
                  const isClosed = session.status === 'CLOSED';

                  return (
                    <tr key={sId}>
                      <td>
                        <strong>#{sId}</strong>
                        {session.tags && (
                          <div className="table-tags">
                            <span className="tag-badge">{session.tags}</span>
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="user-id-cell">{cId}</span>
                      </td>
                      <td>
                        <span className="agent-id-cell">{aId}</span>
                      </td>
                      <td>
                        <span
                          className="priority-tag"
                          style={{
                            backgroundColor: `${getPriorityColor(session.priority)}22`,
                            color: getPriorityColor(session.priority),
                            borderColor: getPriorityColor(session.priority)
                          }}
                        >
                          {session.priority || 'NORMAL'}
                        </span>
                      </td>
                      <td>
                        <span
                          className="status-tag"
                          style={{ background: getStatusColor(session.status) }}
                        >
                          {session.status}
                        </span>
                      </td>
                      <td>{formatDate(session.startTime || session.createdDate)}</td>
                      <td>{formatDuration(session)}</td>
                      <td>
                        <div className="action-buttons">
                          {onSelectSession && (
                            <button
                              className="btn-table-action btn-open"
                              onClick={() => onSelectSession(session)}
                              title="Open Chat"
                            >
                              💬 Open
                            </button>
                          )}
                          {!isClosed && onCloseSession && (
                            <button
                              className="btn-table-action btn-close"
                              onClick={() => onCloseSession(sId)}
                              title="Close Session"
                            >
                              ✕ Close
                            </button>
                          )}
                          {onDeleteSession && (
                            <button
                              className="btn-table-action btn-delete"
                              onClick={() => onDeleteSession(sId)}
                              title="Delete Session"
                              style={{ background: '#e53e3e', color: '#fff' }}
                            >
                              🗑️ Delete
                            </button>
                          )}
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
    </div>
  );
}

export default SessionOverview;
