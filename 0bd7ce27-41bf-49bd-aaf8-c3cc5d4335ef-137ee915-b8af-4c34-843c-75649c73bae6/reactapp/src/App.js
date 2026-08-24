import React, { useState } from 'react';
import './App.css';
import api from './utils/api';
import AuthScreen from './components/AuthScreen';
import CustomerPortal from './components/CustomerPortal';
import AgentWorkspace from './components/AgentWorkspace';
import AdminWorkspace from './components/AdminWorkspace';

function App() {
  const [currentUser, setCurrentUser] = useState(() => api.getCurrentUser());
  const [activeRoleView, setActiveRoleView] = useState(() => {
    const user = api.getCurrentUser();
    return user?.role || 'CUSTOMER';
  });
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    const role = user?.role?.toUpperCase() || 'CUSTOMER';
    setActiveRoleView(role);
    showToast(`Authenticated as ${user.username} (${role})`);
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
    setActiveRoleView('CUSTOMER');
    showToast('Logged out successfully.');
  };

  // If user is not authenticated, show strict full-screen Auth Screen
  if (!currentUser || !api.getToken()) {
    return (
      <div className="app-root-auth">
        {toastMessage && <div className="toast-notification">{toastMessage}</div>}
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      </div>
    );
  }

  const userRole = (currentUser.role || 'CUSTOMER').toUpperCase();

  return (
    <div className="app-container">
      {toastMessage && <div className="toast-notification">{toastMessage}</div>}

      {/* Enterprise Top Header Bar */}
      <header className="app-header">
        <div className="header-content">
          <div className="brand-section">
            <div className="header-logo-icon">⚡</div>
            <div className="brand-titles">
              <h1 className="header-brand-title">OmniChannel Chat Support</h1>
              <span className="system-status-badge">
                <span className="live-pulse-dot"></span> Live Enterprise Engine
              </span>
            </div>
          </div>

          <div className="header-actions">
            {/* Current Logged-In User Profile */}
            <div className="user-profile-badge">
              <div className="user-avatar-circle">
                {currentUser.username ? currentUser.username.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="user-details">
                <span className="user-name">{currentUser.username}</span>
                <span className={`user-role-tag role-${userRole.toLowerCase()}`}>{userRole}</span>
              </div>
              <button
                className="btn-logout"
                onClick={handleLogout}
                title="Sign out of this session"
              >
                Sign Out ⎋
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Role-Specific Portal Content */}
      <main className="app-main-content">
        {activeRoleView === 'CUSTOMER' && (
          <CustomerPortal currentUser={currentUser} onLogout={handleLogout} />
        )}

        {activeRoleView === 'AGENT' && (
          <AgentWorkspace currentUser={currentUser} />
        )}

        {(activeRoleView === 'ADMIN' || activeRoleView === 'SUPERVISOR') && (
          <AdminWorkspace currentUser={currentUser} />
        )}
      </main>
    </div>
  );
}

export default App;
