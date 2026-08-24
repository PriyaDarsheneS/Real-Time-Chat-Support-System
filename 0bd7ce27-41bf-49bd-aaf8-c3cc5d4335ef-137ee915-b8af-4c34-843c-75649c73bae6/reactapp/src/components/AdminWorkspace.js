import React, { useState } from 'react';
import AnalyticsDashboardView from './AnalyticsDashboardView';
import SessionOverview from './SessionOverview';
import QueueView from './QueueView';
import UsersView from './UsersView';
import AvailabilityView from './AvailabilityView';
import AuditLogsView from './AuditLogsView';
import NotificationsView from './NotificationsView';

function AdminWorkspace({ currentUser }) {
  const [activeTab, setActiveTab] = useState('analytics');

  return (
    <div className="admin-workspace-container">
      {/* Top Admin Navigation Sub-Header */}
      <div className="admin-subnav-bar">
        <div className="admin-nav-tabs">
          <button
            className={`admin-nav-tab ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            📊 Analytics & KPIs
          </button>
          <button
            className={`admin-nav-tab ${activeTab === 'sessions' ? 'active' : ''}`}
            onClick={() => setActiveTab('sessions')}
          >
            💬 Sessions Monitor
          </button>
          <button
            className={`admin-nav-tab ${activeTab === 'queue' ? 'active' : ''}`}
            onClick={() => setActiveTab('queue')}
          >
            ⏳ Queue Oversight
          </button>
          <button
            className={`admin-nav-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            👥 User Management
          </button>
          <button
            className={`admin-nav-tab ${activeTab === 'availability' ? 'active' : ''}`}
            onClick={() => setActiveTab('availability')}
          >
            🎧 Agent Availabilities
          </button>
          <button
            className={`admin-nav-tab ${activeTab === 'audit' ? 'active' : ''}`}
            onClick={() => setActiveTab('audit')}
          >
            📋 Audit Logs
          </button>
          <button
            className={`admin-nav-tab ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            🔔 System Alerts
          </button>
        </div>
      </div>

      {/* Dynamic Content View based on activeTab */}
      <div className="admin-tab-content">
        {activeTab === 'analytics' && <AnalyticsDashboardView />}
        {activeTab === 'sessions' && <SessionOverview />}
        {activeTab === 'queue' && <QueueView currentUserId={currentUser?.username || 'admin'} />}
        {activeTab === 'users' && <UsersView />}
        {activeTab === 'availability' && <AvailabilityView />}
        {activeTab === 'audit' && <AuditLogsView />}
        {activeTab === 'notifications' && <NotificationsView currentUserId={currentUser?.username || 'admin'} />}
      </div>
    </div>
  );
}

export default AdminWorkspace;
