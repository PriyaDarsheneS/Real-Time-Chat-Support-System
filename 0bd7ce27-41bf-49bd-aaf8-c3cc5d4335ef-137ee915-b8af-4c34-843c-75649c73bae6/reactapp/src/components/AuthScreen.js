import React, { useState } from 'react';
import api from '../utils/api';

function AuthScreen({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    const cleanUsername = username.trim();
    const cleanPassword = password.trim();
    const cleanEmail = email.trim();

    try {
      if (isLogin) {
        if (!cleanUsername || !cleanPassword) {
          setErrorMessage('Username and password are required.');
          setLoading(false);
          return;
        }

        const data = await api.login({ username: cleanUsername, password: cleanPassword });
        const userObj = {
          username: data.username || cleanUsername,
          role: data.role || 'CUSTOMER',
          userId: data.userId || null,
          token: data.token
        };
        api.setCurrentUser(userObj);
        setSuccessMessage(`Welcome back! Loading workspace...`);
        setTimeout(() => {
          if (onAuthSuccess) onAuthSuccess(userObj);
        }, 400);
      } else {
        if (!cleanUsername || !cleanEmail || !cleanPassword) {
          setErrorMessage('Username, email, and password are required.');
          setLoading(false);
          return;
        }

        await api.register({
          username: cleanUsername,
          email: cleanEmail,
          password: cleanPassword,
          role: role
        });

        // Automatically log in with the newly registered credentials
        const loginData = await api.login({ username: cleanUsername, password: cleanPassword });
        const userObj = {
          username: loginData.username || cleanUsername,
          email: cleanEmail,
          role: loginData.role || role,
          userId: loginData.userId || null,
          token: loginData.token
        };
        api.setCurrentUser(userObj);
        setSuccessMessage(`Account created successfully! Entering workspace...`);
        setTimeout(() => {
          if (onAuthSuccess) onAuthSuccess(userObj);
        }, 500);
      }
    } catch (err) {
      console.error('Authentication error:', err);
      if (err?.code === 'ERR_NETWORK' || err?.message === 'Network Error') {
        setErrorMessage('Cannot connect to backend server at http://localhost:8080. Please ensure the Spring Boot server is running.');
      } else if (err?.response?.status === 401) {
        setErrorMessage('Invalid username or password. Please verify your credentials.');
      } else {
        const msg =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          'Authentication failed. Please check your credentials and try again.';
        setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-standalone-wrapper">
      <div className="auth-card-clean">
        <div className="auth-card-header">
          <h2>{isLogin ? 'Sign In' : 'Create an Account'}</h2>
          <p className="auth-card-subtitle">
            {isLogin
              ? 'Enter your credentials to access your portal.'
              : 'Register to start chatting or manage support services.'}
          </p>
        </div>

        {/* Clean Pill Toggle Tabs */}
        <div className="auth-pill-tabs">
          <button
            type="button"
            className={`auth-pill-tab ${isLogin ? 'active' : ''}`}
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
            className={`auth-pill-tab ${!isLogin ? 'active' : ''}`}
            onClick={() => {
              setIsLogin(false);
              setErrorMessage('');
              setSuccessMessage('');
            }}
          >
            Register
          </button>
        </div>

        {/* Feedback Messages */}
        {errorMessage && (
          <div className="auth-alert alert-error">
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="auth-alert alert-success">
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="auth-form-clean">
          <div className="form-field-group">
            <label className="form-field-label">Username</label>
            <input
              type="text"
              className="form-control-input"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          {!isLogin && (
            <div className="form-field-group">
              <label className="form-field-label">Email Address</label>
              <input
                type="email"
                className="form-control-input"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          )}

          <div className="form-field-group">
            <label className="form-field-label">Password</label>
            <input
              type="password"
              className="form-control-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              required
            />
          </div>

          {!isLogin && (
            <div className="form-field-group">
              <label className="form-field-label">Account Role</label>
              <select
                className="form-control-select"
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

          <button
            type="submit"
            className="btn-auth-submit-main"
            disabled={loading}
          >
            {loading ? (
              'Authenticating...'
            ) : isLogin ? (
              'Sign In →'
            ) : (
              'Create Account & Sign In →'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AuthScreen;
