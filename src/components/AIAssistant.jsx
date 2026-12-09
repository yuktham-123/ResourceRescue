
import React, { useState, useRef, useEffect } from 'react';

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hi! 👋 I am RescueBot, your AI assistant. Ask me anything about donating, claiming resources or reducing waste!'
    }
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();

    const userText = input.trim();

    if (!userText || loading) return;

    const previousMessages = messages
  .slice(1)
  .filter(msg => msg.sender === 'user' || msg.sender === 'bot')
      .slice(-8)
      .map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        text: msg.text
      }));

    setMessages(prev => [
      ...prev,
      { sender: 'user', text: userText }
    ]);

    setInput('');
    setLoading(true);

    try {
      const response = await fetch('http://https://resourcerescue-o8dz.onrender.com/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: userText,
          history: previousMessages
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Server error: ${response.status}`);
      }

      if (!data.reply || typeof data.reply !== 'string') {
        throw new Error('The AI returned an empty response.');
      }

      setMessages(prev => [
        ...prev,
        { sender: 'bot', text: data.reply }
      ]);

    } catch (error) {
      console.error('RescueBot error:', error);

      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: `Sorry! ${error.message || 'I am temporarily unavailable. Please try again.'}`
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-widget-container">

      {isOpen && (
        <div className="ai-chat-window">

          <div className="ai-chat-header">
            <span>🌿 RescueBot AI</span>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="ai-close-btn"
            >
              ✕
            </button>
          </div>

          <div className="ai-chat-messages">

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`ai-message ${msg.sender}`}
              >
                {msg.text}
              </div>
            ))}

            {loading && (
              <div className="ai-message bot">
                RescueBot is thinking...
              </div>
            )}

            <div ref={messagesEndRef} />

          </div>

          <form
            onSubmit={handleSend}
            className="ai-chat-input-area"
          >
            <input
              type="text"
              placeholder="Ask RescueBot..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
            >
              {loading ? 'Wait...' : 'Send'}
            </button>
          </form>

        </div>
      )}

      <button
        type="button"
        className="ai-floating-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Ask RescueBot"
      >
        {isOpen ? '✕' : '🤖 AI Help'}
      </button>

    </div>
  );
};

export default AIAssistant;
