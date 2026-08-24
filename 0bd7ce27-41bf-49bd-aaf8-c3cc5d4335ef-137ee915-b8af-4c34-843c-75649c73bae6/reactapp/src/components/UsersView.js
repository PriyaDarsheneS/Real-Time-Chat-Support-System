import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

function UsersView({ onSelectUserForSession }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterRole, setFilterRole] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');

  // Form state
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');

  const showAlert = (msg) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(''), 3500);
  };

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getAllUsers();
      if (Array.isArray(data)) {
        setUsers(data);
      }
    } catch (err) {
      console.warn('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    const interval = setInterval(fetchUsers, 5000);
    return () => clearInterval(interval);
  }, [fetchUsers]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password.trim()) {
      showAlert('Username, email, and password are required.');
      return;
    }

    const payload = {
      username: username.trim(),
      email: email.trim(),
      password: password.trim(),
      passwordHash: password.trim(),
      role: role,
      phone: phone.trim() || null,
      department: department.trim() || null,
      isActive: true,
      status: 'OFFLINE'
    };

    try {
      const created = await api.createUser(payload);
      setUsers((prev) => [created, ...prev]);
      setShowAddModal(false);
      setUsername('');
      setEmail('');
      setPassword('');
      setPhone('');
      setDepartment('');
      showAlert(`User '${created.username || username}' stored in database!`);
      setTimeout(() => fetchUsers(), 300);
    } catch (err) {
      console.error('Failed to create user:', err);
      const msg = err?.response?.data?.message || err?.message || 'Failed to create user';
      showAlert(`Error: ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!id) return;
    try {
      await api.deleteUser(id);
      setUsers((prev) => prev.filter((u) => (u.userId || u.id) !== id));
      showAlert(`User #${id} removed from database.`);
    } catch (err) {
      console.error('Failed to delete user:', err);
      showAlert('Could not delete user.');
    }
  };

  const filteredUsers = users.filter((u) => {
    const r = (u.role || 'CUSTOMER').toUpperCase();
    const matchesRole = filterRole === 'ALL' || r === filterRole;

    const term = searchTerm.toLowerCase();
    const uName = String(u.username || '').toLowerCase();
    const uEmail = String(u.email || '').toLowerCase();
    const uDept = String(u.department || '').toLowerCase();
    const matchesSearch = !term || uName.includes(term) || uEmail.includes(term) || uDept.includes(term);

    return matchesRole && matchesSearch;
  });

  const getRoleColor = (r) => {
    switch (r?.toUpperCase()) {
      case 'ADMIN':
        return '#9b2c2c';
      case 'SUPERVISOR':
        return '#805ad5';
      case 'AGENT':
        return '#2b6cb0';
      case 'CUSTOMER':
      default:
        return '#276749';
    }
  };

  return (
    <div className="section-container">
      {alertMsg && <div className="toast-notification">{alertMsg}</div>}

      <div className="section-header-bar">
        <div>
          <h2>👥 User Directory & Accounts ({users.length})</h2>
          <p style={{ color: '#a0aec0', fontSize: '13px', margin: '4px 0 0' }}>
            Registered customer and staff accounts mapped directly to <code>Users</code> database table.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={fetchUsers} title="Refresh users">
            🔄 Refresh
          </button>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            + Add New User
          </button>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '20px' }}>
        <div className="stat-card" onClick={() => setFilterRole('ALL')}>
          <div className="stat-icon" style={{ background: '#667eea' }}>
            👥
          </div>
          <div className="stat-info">
            <h3>Total Users</h3>
            <p className="stat-number">{users.length}</p>
          </div>
        </div>
        <div className="stat-card" onClick={() => setFilterRole('CUSTOMER')}>
          <div className="stat-icon" style={{ background: '#38a169' }}>
            👤
          </div>
          <div className="stat-info">
            <h3>Customers</h3>
            <p className="stat-number">{users.filter((u) => (u.role || '').toUpperCase() === 'CUSTOMER').length}</p>
          </div>
        </div>
        <div className="stat-card" onClick={() => setFilterRole('AGENT')}>
          <div className="stat-icon" style={{ background: '#3182ce' }}>
            🎧
          </div>
          <div className="stat-info">
            <h3>Agents</h3>
            <p className="stat-number">{users.filter((u) => (u.role || '').toUpperCase() === 'AGENT').length}</p>
          </div>
        </div>
        <div className="stat-card" onClick={() => setFilterRole('ADMIN')}>
          <div className="stat-icon" style={{ background: '#e53e3e' }}>
            🛡️
          </div>
          <div className="stat-info">
            <h3>Admins</h3>
            <p className="stat-number">{users.filter((u) => (u.role || '').toUpperCase() === 'ADMIN').length}</p>
          </div>
        </div>
      </div>

      <div className="sessions-table-container">
        <div className="table-controls-header">
          <div className="table-filters">
            <input
              type="text"
              className="search-input"
              placeholder="Search user by username, email, department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="filter-pill-group">
              {['ALL', 'CUSTOMER', 'AGENT', 'ADMIN', 'SUPERVISOR'].map((tab) => (
                <button
                  key={tab}
                  className={`filter-pill ${filterRole === tab ? 'active' : ''}`}
                  onClick={() => setFilterRole(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading && users.length === 0 ? (
          <p className="no-data">Loading users...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="no-data">No users found matching current filter.</p>
        ) : (
          <div className="table-wrapper">
            <table className="sessions-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const uId = user.userId || user.id;

                  return (
                    <tr key={uId}>
                      <td>
                        <strong>#{uId}</strong>
                      </td>
                      <td>
                        <span className="user-id-cell">{user.username}</span>
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <span
                          className="status-tag"
                          style={{
                            background: getRoleColor(user.role),
                            color: '#fff'
                          }}
                        >
                          {user.role || 'CUSTOMER'}
                        </span>
                      </td>
                      <td>{user.phone || '—'}</td>
                      <td>{user.department || '—'}</td>
                      <td>
                        <span
                          style={{
                            color: (user.status || 'OFFLINE').toUpperCase() === 'ONLINE' ? '#48bb78' : '#a0aec0',
                            fontWeight: 600,
                            fontSize: '12px'
                          }}
                        >
                          ● {user.status || 'OFFLINE'}
                        </span>
                      </td>
                      <td>
                        {user.createdDate
                          ? new Date(user.createdDate).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })
                          : '—'}
                      </td>
                      <td>
                        <div className="action-buttons">
                          {onSelectUserForSession && (
                            <button
                              className="btn-table-action btn-open"
                              onClick={() => onSelectUserForSession(user)}
                              title="Start chat session with this user"
                            >
                              💬 Chat
                            </button>
                          )}
                          <button
                            className="btn-table-action btn-delete"
                            onClick={() => handleDeleteUser(uId)}
                            title="Delete user account"
                            style={{ background: '#e53e3e', color: '#fff' }}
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

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2>Add New User Account</h2>
              <button className="btn-modal-close" onClick={() => setShowAddModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. john_doe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="e.g. john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Role</label>
                <select
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="CUSTOMER">CUSTOMER</option>
                  <option value="AGENT">AGENT</option>
                  <option value="SUPERVISOR">SUPERVISOR</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Phone Number</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. +1234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Department</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Support"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsersView;
