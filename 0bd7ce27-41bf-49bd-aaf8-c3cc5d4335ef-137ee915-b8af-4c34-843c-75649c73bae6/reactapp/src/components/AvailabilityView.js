import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

function AvailabilityView({ onSelectAgentForChat }) {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');

  // Form state
  const [agentId, setAgentId] = useState('');
  const [status, setStatus] = useState('AVAILABLE');
  const [maxChats, setMaxChats] = useState(5);
  const [currentChats, setCurrentChats] = useState(0);
  const [shiftStart] = useState('09:00:00');
  const [shiftEnd] = useState('17:00:00');
  const [skills, setSkills] = useState('Customer Support, Billing');
  const [languages, setLanguages] = useState('English, Spanish');

  const showAlert = (msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(''), 3500);
  };

  const fetchAvailabilities = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getAllAvailability();
      if (Array.isArray(data)) {
        setAgents(data);
      }
    } catch (err) {
      console.warn('Error fetching agent availabilities:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailabilities();
    const interval = setInterval(fetchAvailabilities, 5000);
    return () => clearInterval(interval);
  }, [fetchAvailabilities]);

  const handleSaveAvailability = async (e) => {
    e.preventDefault();
    const aId = agentId.trim();
    if (!aId) return;

    const payload = {
      agentId: aId,
      status: status,
      maxConcurrentChats: Number(maxChats) || 5,
      currentChatCount: Number(currentChats) || 0,
      shiftStart: shiftStart,
      shiftEnd: shiftEnd,
      skills: skills,
      languages: languages
    };

    try {
      const saved = await api.createAvailability(payload);
      setAgents((prev) => {
        const idx = prev.findIndex((a) => a.agentId === aId || (a.availabilityId && a.availabilityId === saved.availabilityId));
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [saved, ...prev];
      });
      setShowAddModal(false);
      setAgentId('');
      showAlert(`Agent ${aId} availability updated in database!`);
    } catch (err) {
      console.error('Error saving agent availability:', err);
      showAlert('Failed to update agent availability.');
    }
  };

  const handleQuickStatusChange = async (agent, newStatus) => {
    const payload = {
      ...agent,
      status: newStatus
    };
    try {
      const updated = await api.createAvailability(payload);
      setAgents((prev) =>
        prev.map((a) =>
          (a.availabilityId || a.id) === (agent.availabilityId || agent.id) || a.agentId === agent.agentId
            ? { ...a, ...updated, status: newStatus }
            : a
        )
      );
      showAlert(`${agent.agentId} status updated to ${newStatus}`);
    } catch (err) {
      console.error('Failed to change status:', err);
    }
  };

  const filteredAgents = agents.filter((agent) => {
    const s = (agent.status || 'OFFLINE').toUpperCase();
    const matchesStatus = filterStatus === 'ALL' || s === filterStatus;
    const term = searchTerm.toLowerCase();
    const aId = String(agent.agentId || '').toLowerCase();
    const sk = String(agent.skills || '').toLowerCase();
    const lang = String(agent.languages || '').toLowerCase();
    const matchesSearch = !term || aId.includes(term) || sk.includes(term) || lang.includes(term);

    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (st) => {
    switch (st?.toUpperCase()) {
      case 'AVAILABLE':
        return '#48bb78';
      case 'BUSY':
        return '#ed8936';
      case 'BREAK':
        return '#ecc94b';
      case 'OFFLINE':
      default:
        return '#a0aec0';
    }
  };

  return (
    <div className="section-container">
      {alertMsg && <div className="toast-notification">{alertMsg}</div>}

      <div className="section-header-bar">
        <div>
          <h2>🎧 Agent Availability & Roster ({agents.length})</h2>
          <p style={{ color: '#a0aec0', fontSize: '13px', margin: '4px 0 0' }}>
            Live status and capacity mapped directly to <code>AgentAvailability</code> database table.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={fetchAvailabilities} title="Refresh">
            🔄 Refresh
          </button>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            + Register / Update Agent
          </button>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '20px' }}>
        <div className="stat-card" onClick={() => setFilterStatus('ALL')}>
          <div className="stat-icon" style={{ background: '#667eea' }}>
            👥
          </div>
          <div className="stat-info">
            <h3>Total Roster</h3>
            <p className="stat-number">{agents.length}</p>
          </div>
        </div>
        <div className="stat-card" onClick={() => setFilterStatus('AVAILABLE')}>
          <div className="stat-icon" style={{ background: '#48bb78' }}>
            🟢
          </div>
          <div className="stat-info">
            <h3>Available</h3>
            <p className="stat-number">
              {agents.filter((a) => (a.status || '').toUpperCase() === 'AVAILABLE').length}
            </p>
          </div>
        </div>
        <div className="stat-card" onClick={() => setFilterStatus('BUSY')}>
          <div className="stat-icon" style={{ background: '#ed8936' }}>
            🟠
          </div>
          <div className="stat-info">
            <h3>Busy</h3>
            <p className="stat-number">{agents.filter((a) => (a.status || '').toUpperCase() === 'BUSY').length}</p>
          </div>
        </div>
        <div className="stat-card" onClick={() => setFilterStatus('OFFLINE')}>
          <div className="stat-icon" style={{ background: '#718096' }}>
            ⚪
          </div>
          <div className="stat-info">
            <h3>Offline</h3>
            <p className="stat-number">
              {agents.filter((a) => (a.status || 'OFFLINE').toUpperCase() === 'OFFLINE').length}
            </p>
          </div>
        </div>
      </div>

      <div className="sessions-table-container">
        <div className="table-controls-header">
          <div className="table-filters">
            <input
              type="text"
              className="search-input"
              placeholder="Search agent ID, skills, languages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="filter-pill-group">
              {['ALL', 'AVAILABLE', 'BUSY', 'BREAK', 'OFFLINE'].map((tab) => (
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

        {loading && agents.length === 0 ? (
          <p className="no-data">Loading agent roster...</p>
        ) : filteredAgents.length === 0 ? (
          <p className="no-data">No agents found matching current filter.</p>
        ) : (
          <div className="table-wrapper">
            <table className="sessions-table">
              <thead>
                <tr>
                  <th>Agent ID</th>
                  <th>Current Status</th>
                  <th>Load / Capacity</th>
                  <th>Skills</th>
                  <th>Languages</th>
                  <th>Shift Hours</th>
                  <th>Last Update</th>
                  <th>Quick Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAgents.map((agent) => {
                  const aId = agent.agentId || `agent_${agent.availabilityId}`;
                  const curr = agent.currentChatCount || 0;
                  const max = agent.maxConcurrentChats || 5;
                  const st = agent.status || 'OFFLINE';

                  return (
                    <tr key={agent.availabilityId || aId}>
                      <td>
                        <strong>{aId}</strong>
                      </td>
                      <td>
                        <span
                          className="status-tag"
                          style={{
                            background: getStatusColor(st),
                            color: st === 'BREAK' ? '#2d3748' : '#fff'
                          }}
                        >
                          ● {st}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: curr >= max ? '#e53e3e' : '#e2e8f0' }}>
                          {curr} / {max} chats
                        </span>
                      </td>
                      <td>
                        <span className="tag-badge">{agent.skills || 'General'}</span>
                      </td>
                      <td>{agent.languages || 'English'}</td>
                      <td>
                        {agent.shiftStart && agent.shiftEnd
                          ? `${agent.shiftStart} - ${agent.shiftEnd}`
                          : 'Standard (9-5)'}
                      </td>
                      <td>
                        {agent.lastStatusUpdate
                          ? new Date(agent.lastStatusUpdate).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : 'N/A'}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <select
                            className="form-select"
                            style={{ padding: '3px 6px', fontSize: '12px', width: '110px' }}
                            value={st}
                            onChange={(e) => handleQuickStatusChange(agent, e.target.value)}
                          >
                            <option value="AVAILABLE">AVAILABLE</option>
                            <option value="BUSY">BUSY</option>
                            <option value="BREAK">BREAK</option>
                            <option value="OFFLINE">OFFLINE</option>
                          </select>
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

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2>Register / Update Support Agent</h2>
              <button className="btn-modal-close" onClick={() => setShowAddModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveAvailability}>
              <div className="form-group">
                <label>Agent ID / Handle</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. agent_sarah"
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="AVAILABLE">AVAILABLE (Online & ready)</option>
                  <option value="BUSY">BUSY (In chats)</option>
                  <option value="BREAK">BREAK (Temporary away)</option>
                  <option value="OFFLINE">OFFLINE</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Max Concurrent Chats</label>
                  <input
                    type="number"
                    className="form-input"
                    min="1"
                    max="20"
                    value={maxChats}
                    onChange={(e) => setMaxChats(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Current Active Chats</label>
                  <input
                    type="number"
                    className="form-input"
                    min="0"
                    max="20"
                    value={currentChats}
                    onChange={(e) => setCurrentChats(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Skills / Department</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Billing, Technical Support"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Supported Languages</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. English, Spanish, French"
                  value={languages}
                  onChange={(e) => setLanguages(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save to Database
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AvailabilityView;
