import React, { useState } from 'react';
import api from '../utils/api';

function AuthModal({ isOpen, onClose, onAuthSuccess, initialMode = 'login' }) {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    try {
      if (isLogin) {
        if (!username.trim() || !password.trim()) {
          setErrorMessage('Username and password are required.');
          setLoading(false);
          return;
        }

        const data = await api.login({ username: username.trim(), password: password.trim() });
        const userObj = {
          username: username.trim(),
          role: role || 'CUSTOMER',
          token: data.token
        };
        api.setCurrentUser(userObj);
        setSuccessMessage('Logged in successfully!');
        setTimeout(() => {
          if (onAuthSuccess) onAuthSuccess(userObj);
          onClose();
        }, 500);
      } else {
        if (!username.trim() || !email.trim() || !password.trim()) {
          setErrorMessage('Username, email, and password are required.');
          setLoading(false);
          return;
        }

        await api.register({
          username: username.trim(),
          email: email.trim(),
          password: password.trim(),
          role: role
        });

        // Automatically log in after successful registration
        const loginData = await api.login({ username: username.trim(), password: password.trim() });
        const userObj = {
          username: username.trim(),
          email: email.trim(),
          role: role,
          token: loginData.token
        };
        api.setCurrentUser(userObj);
        setSuccessMessage('Registration successful! Authenticated with JWT.');
        setTimeout(() => {
          if (onAuthSuccess) onAuthSuccess(userObj);
          onClose();
        }, 600);
      }
    } catch (err) {
      console.error('Auth operation error:', err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Authentication failed. Please check credentials.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content auth-modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '440px' }}
      >
        <div className="modal-header">
          <h2>{isLogin ? '🔐 Sign In to Chat Support' : '📝 Create New Account'}</h2>
          <button className="btn-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="auth-tab-toggle" style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
          <button
            type="button"
            className={`tab-button ${isLogin ? 'active' : ''}`}
            style={{ flex: 1, padding: '8px' }}
            onClick={() => {
              setIsLogin(true);
              setErrorMessage('');
              setSuccessMessage('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`tab-button ${!isLogin ? 'active' : ''}`}
            style={{ flex: 1, padding: '8px' }}
            onClick={() => {
              setIsLogin(false);
              setErrorMessage('');
              setSuccessMessage('');
            }}
          >
            Register
          </button>
        </div>

        {errorMessage && (
          <div className="auth-error-banner" style={{ background: '#742a2a', color: '#fed7d7', padding: '10px', borderRadius: '6px', marginBottom: '14px', fontSize: '13px' }}>
            ⚠️ {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="auth-success-banner" style={{ background: '#22543d', color: '#c6f6d5', padding: '10px', borderRadius: '6px', marginBottom: '14px', fontSize: '13px' }}>
            ✅ {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. jdoe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="e.g. user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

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

          {!isLogin && (
            <div className="form-group">
              <label>System Role</label>
              <select
                className="form-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="CUSTOMER">Customer</option>
                <option value="AGENT">Support Agent</option>
                <option value="SUPERVISOR">Supervisor</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>
          )}

          <div className="modal-actions" style={{ marginTop: '20px' }}>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Register Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AuthModal;
