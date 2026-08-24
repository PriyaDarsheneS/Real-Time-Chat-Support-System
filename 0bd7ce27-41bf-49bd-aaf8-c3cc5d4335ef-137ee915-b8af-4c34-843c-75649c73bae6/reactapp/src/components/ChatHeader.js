import React from 'react';

function ChatHeader({ recipient, online, onEndChat, onDeleteChat, session, agent }) {
  const getAgentName = () => {
    if (recipient?.name) return recipient.name;
    if (agent?.name) return agent.name;
    if (session) {
      if (!session.agentId) return 'Waiting for Agent...';
      return session.agentId || 'Support Agent';
    }
    return 'Support Agent';
  };

  const isAgentOnline =
    typeof online === 'boolean'
      ? online
      : agent?.available !== undefined
      ? agent.available === true
      : session?.status === 'CONNECTED';

  return (
    <div className="chat-header">
      <div className="chat-header-title">
        <h2>{session?.id ? `Chat Session #${session.id}` : 'Support Chat'}</h2>
        <div className="agent-status">
          <div
            data-testid="online-dot"
            className={`status-indicator ${isAgentOnline ? '' : 'offline'}`}
          ></div>
          <span data-testid="recipient-name">{getAgentName()}</span>
          <span
            data-testid="status-text"
            style={{ color: isAgentOnline ? '#4caf50' : '#999' }}
          >
            {isAgentOnline ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>
      <div className="chat-header-actions">
        <button
          className="btn-end-chat"
          data-testid="end-chat-btn"
          onClick={onEndChat}
        >
          End Chat
        </button>
        {onDeleteChat && (
          <button
            className="btn-delete-chat"
            data-testid="delete-chat-btn"
            onClick={onDeleteChat}
            style={{
              marginLeft: '8px',
              padding: '6px 12px',
              background: '#e53e3e',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: '13px'
            }}
          >
            🗑️ Delete
          </button>
        )}
      </div>
    </div>
  );
}

export default ChatHeader;
