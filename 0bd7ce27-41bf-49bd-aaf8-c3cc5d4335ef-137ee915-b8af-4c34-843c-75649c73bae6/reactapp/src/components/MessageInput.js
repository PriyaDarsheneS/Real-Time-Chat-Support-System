import React, { useState, useRef } from 'react';

function MessageInput({
  onSend,
  onSendMessage,
  disabled = false,
  isLoading = false,
  placeholder = 'Type your message... (Shift+Enter for new line)'
}) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef(null);

  const sendCallback = onSend || onSendMessage;
  const isInputDisabled = Boolean(disabled);
  const isSendDisabled = !message.trim() || Boolean(disabled || isLoading);

  const handleChange = (e) => {
    setMessage(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        120
      )}px`;
    }
  };

  const handleSend = () => {
    if (message.trim() && !isSendDisabled) {
      if (sendCallback) {
        sendCallback(message.trim());
      }
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="message-input-container">
      <div className="input-wrapper">
        <textarea
          ref={textareaRef}
          data-testid="message-input"
          className="input-field"
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isInputDisabled}
          rows="1"
        />
        <button
          type="button"
          data-testid="send-btn"
          className="btn-send"
          onClick={handleSend}
          disabled={isSendDisabled}
        >
          {isLoading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}

export default MessageInput;
