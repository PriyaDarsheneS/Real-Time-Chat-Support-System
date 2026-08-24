import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { formatDateTime } from '../utils/dateUtils';

function AuditLogsView({ currentUserId }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterAction, setFilterAction] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showLogModal, setShowLogModal] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');

  // Manual log form state
  const [userId, setUserId] = useState(currentUserId || 'admin');
  const [action, setAction] = useState('SYSTEM_EVENT');
  const [entityType, setEntityType] = useState('SESSION');
  const [entityId, setEntityId] = useState('');
  const [details, setDetails] = useState('');

  const showAlert = (msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(''), 3500);
  };

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getAllAuditLogs();
      if (Array.isArray(data)) {
        // Sort newest first
        const sorted = [...data].sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
        setLogs(sorted);
      }
    } catch (err) {
      console.warn('Error fetching audit logs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, [fetchLogs]);

  const handleCreateLog = async (e) => {
    e.preventDefault();
    const payload = {
      userId: userId.trim() || 'system',
      action: action,
      entityType: entityType,
      entityId: entityId.trim() || 'N/A',
      details: details.trim() || 'Manual audit entry created from frontend',
      ipAddress: '127.0.0.1'
    };

    try {
      const created = await api.createAuditLog(payload);
      setLogs((prev) => [created, ...prev]);
      setShowLogModal(false);
      setDetails('');
      setEntityId('');
      showAlert('Audit log recorded into database!');
    } catch (err) {
      console.error('Error logging audit event:', err);
      showAlert('Failed to record audit log.');
    }
  };

  const filteredLogs = logs.filter((log) => {
    const act = (log.action || '').toUpperCase();
    const matchesAction = filterAction === 'ALL' || act.includes(filterAction);

    const term = searchTerm.toLowerCase();
    const uId = String(log.userId || '').toLowerCase();
    const det = String(log.details || '').toLowerCase();
    const eType = String(log.entityType || '').toLowerCase();
    const eId = String(log.entityId || '').toLowerCase();
    const matchesSearch = !term || uId.includes(term) || det.includes(term) || eType.includes(term) || eId.includes(term) || act.includes(term);

    return matchesAction && matchesSearch;
  });

  const getActionColor = (act) => {
    const a = act?.toUpperCase() || '';
    if (a.includes('DELETE') || a.includes('REMOVE') || a.includes('CANCEL')) return '#e53e3e';
    if (a.includes('CREATE') || a.includes('REGISTER') || a.includes('START')) return '#38a169';
    if (a.includes('UPDATE') || a.includes('EDIT') || a.includes('ASSIGN')) return '#dd6b20';
    if (a.includes('LOGIN') || a.includes('AUTH')) return '#3182ce';
    return '#805ad5';
  };

  return (
    <div className="section-container">
      {alertMsg && <div className="toast-notification">{alertMsg}</div>}

      <div className="section-header-bar">
        <div>
          <h2>📋 System Audit Logs ({logs.length})</h2>
          <p style={{ color: '#a0aec0', fontSize: '13px', margin: '4px 0 0' }}>
            Immutable security and activity trail mapped directly to <code>AuditLog</code> database table.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={fetchLogs} title="Refresh logs">
            🔄 Refresh
          </button>
          <button className="btn-primary" onClick={() => setShowLogModal(true)}>
            + Record Audit Entry
          </button>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '20px' }}>
        <div className="stat-card" onClick={() => setFilterAction('ALL')}>
          <div className="stat-icon" style={{ background: '#667eea' }}>
            📜
          </div>
          <div className="stat-info">
            <h3>Total Logs</h3>
            <p className="stat-number">{logs.length}</p>
          </div>
        </div>
        <div className="stat-card" onClick={() => setFilterAction('CREATE')}>
          <div className="stat-icon" style={{ background: '#38a169' }}>
            ➕
          </div>
          <div className="stat-info">
            <h3>Creations</h3>
            <p className="stat-number">{logs.filter((l) => (l.action || '').toUpperCase().includes('CREATE')).length}</p>
          </div>
        </div>
        <div className="stat-card" onClick={() => setFilterAction('UPDATE')}>
          <div className="stat-icon" style={{ background: '#dd6b20' }}>
            ✏️
          </div>
          <div className="stat-info">
            <h3>Updates</h3>
            <p className="stat-number">{logs.filter((l) => (l.action || '').toUpperCase().includes('UPDATE')).length}</p>
          </div>
        </div>
        <div className="stat-card" onClick={() => setFilterAction('DELETE')}>
          <div className="stat-icon" style={{ background: '#e53e3e' }}>
            🗑️
          </div>
          <div className="stat-info">
            <h3>Deletions</h3>
            <p className="stat-number">{logs.filter((l) => (l.action || '').toUpperCase().includes('DELETE')).length}</p>
          </div>
        </div>
      </div>

      <div className="sessions-table-container">
        <div className="table-controls-header">
          <div className="table-filters">
            <input
              type="text"
              className="search-input"
              placeholder="Search audit trail by user, action, entity, details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="filter-pill-group">
              {['ALL', 'CREATE', 'UPDATE', 'DELETE', 'LOGIN'].map((tab) => (
                <button
                  key={tab}
                  className={`filter-pill ${filterAction === tab ? 'active' : ''}`}
                  onClick={() => setFilterAction(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading && logs.length === 0 ? (
          <p className="no-data">Loading audit logs...</p>
        ) : filteredLogs.length === 0 ? (
          <p className="no-data">No audit log records found matching filter.</p>
        ) : (
          <div className="table-wrapper">
            <table className="sessions-table">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>User / Actor</th>
                  <th>Action</th>
                  <th>Entity Type</th>
                  <th>Entity ID</th>
                  <th>Details</th>
                  <th>IP Address</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => {
                  const lId = log.id || log.logId;

                  return (
                    <tr key={lId}>
                      <td>
                        <strong style={{ fontSize: '12px' }}>{log.logId || `#${log.id}`}</strong>
                      </td>
                      <td>
                        <span className="user-id-cell">{log.userId || 'system'}</span>
                      </td>
                      <td>
                        <span
                          className="status-tag"
                          style={{ background: getActionColor(log.action) }}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td>{log.entityType || '—'}</td>
                      <td>
                        <code>{log.entityId || '—'}</code>
                      </td>
                      <td style={{ maxWidth: '280px' }}>{log.details || '—'}</td>
                      <td>{log.ipAddress || '127.0.0.1'}</td>
                      <td>
                        {formatDateTime(log.timestamp, 'Just now')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showLogModal && (
        <div className="modal-backdrop" onClick={() => setShowLogModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2>Record Manual Audit Event</h2>
              <button className="btn-modal-close" onClick={() => setShowLogModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateLog}>
              <div className="form-group">
                <label>Actor / User ID</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. admin or cust_101"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Action Performed</label>
                <select
                  className="form-select"
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                >
                  <option value="USER_LOGIN">USER_LOGIN</option>
                  <option value="USER_REGISTER">USER_REGISTER</option>
                  <option value="SESSION_CREATE">SESSION_CREATE</option>
                  <option value="SESSION_CLOSE">SESSION_CLOSE</option>
                  <option value="SESSION_DELETE">SESSION_DELETE</option>
                  <option value="MESSAGE_SEND">MESSAGE_SEND</option>
                  <option value="QUEUE_JOIN">QUEUE_JOIN</option>
                  <option value="SYSTEM_EVENT">SYSTEM_EVENT</option>
                </select>
              </div>

              <div className="form-group">
                <label>Entity Type</label>
                <select
                  className="form-select"
                  value={entityType}
                  onChange={(e) => setEntityType(e.target.value)}
                >
                  <option value="SESSION">SESSION</option>
                  <option value="MESSAGE">MESSAGE</option>
                  <option value="USER">USER</option>
                  <option value="QUEUE">QUEUE</option>
                  <option value="NOTIFICATION">NOTIFICATION</option>
                  <option value="SYSTEM">SYSTEM</option>
                </select>
              </div>

              <div className="form-group">
                <label>Entity ID (optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 101 or sess_42"
                  value={entityId}
                  onChange={(e) => setEntityId(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Details / Log Description</label>
                <textarea
                  className="form-input"
                  rows="3"
                  placeholder="Describe the action or audit note..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowLogModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Record Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AuditLogsView;
