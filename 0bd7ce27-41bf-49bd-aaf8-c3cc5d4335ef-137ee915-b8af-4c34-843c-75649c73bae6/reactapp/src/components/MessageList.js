import React from 'react';
import { formatTime } from '../utils/dateUtils';

function MessageList({ messages = [], currentUserId, myId }) {
  const effectiveUserId = myId || currentUserId;

  if (!messages || messages.length === 0) {
    return (
      <div className="messages-container">
        <div className="empty-messages">
          <p>No messages yet.</p>
        </div>
      </div>
    );
  }

  const getInitial = (sender) => {
    return sender ? String(sender).charAt(0).toUpperCase() : 'U';
  };

  return (
    <div className="messages-container">
      {messages.map((msg, index) => {
        const sender = msg.senderId || msg.sender || '';
        const isSent = Boolean(
          effectiveUserId &&
            (String(sender).toLowerCase() === String(effectiveUserId).toLowerCase() ||
              (currentUserId && String(sender).toLowerCase() === String(currentUserId).toLowerCase()) ||
              (myId && String(sender).toLowerCase() === String(myId).toLowerCase()))
        );

        const msgContent = msg.content !== undefined ? msg.content : (msg.message || msg.text || '');
        const isRead =
          msg.isRead === true ||
          msg.isRead === 'true' ||
          msg.read === true ||
          msg.read === 'true' ||
          String(msg.deliveryStatus || '').toUpperCase() === 'READ';

        return (
          <div
            key={msg.messageId || msg.id || index}
            className={`message ${isSent ? 'sent' : 'received'}`}
          >
            {!isSent && (
              <div className="message-avatar" title={sender || 'Agent'}>
                {getInitial(sender || 'A')}
              </div>
            )}
            <div className="message-content">
              <div className="message-meta">
                <span className="sender-name">
                  {isSent ? 'You' : sender || 'Support Specialist'}
                </span>
                <span
                  className="message-time"
                  data-testid={`timestamp-${index}`}
                >
                  {formatTime(msg.timestamp || msg.createdDate || Date.now())}
                </span>
              </div>
              <div className="message-bubble">
                <p>{msgContent}</p>
                {isSent && (
                  <span
                    className={`read-receipt ${isRead ? 'receipt-read' : 'receipt-sent'}`}
                    title={isRead ? 'Read by recipient' : 'Sent - unread'}
                  >
                    {isRead ? ' ✓✓ Read' : ' ✓ Sent'}
                  </span>
                )}
              </div>
            </div>
            {isSent && (
              <div className="message-avatar sent-avatar" title="You">
                {getInitial(effectiveUserId)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default MessageList;
