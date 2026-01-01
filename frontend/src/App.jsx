import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import './App.css';

function App() {
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, []);

  // Safely parse JSON responses that may be empty
  const safeParseJSON = async (response) => {
    if (!response) return null;
    if (response.status === 204) return null;
    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (err) {
      console.error('Failed to parse JSON response:', err);
      return null;
    }
  };

  const fetchConversations = async () => {
    try {
      const response = await fetch('/api/conversations');
      const data = await safeParseJSON(response);
      setConversations(data || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const createNewConversation = async () => {
    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const conversation = await safeParseJSON(response);
      setCurrentConversation(conversation);
      await fetchConversations();
    } catch (error) {
      console.error('Error creating conversation:', error);
    }
  };

  const selectConversation = async (id) => {
    try {
      const response = await fetch(`/api/conversations/${id}`);
      const conversation = await safeParseJSON(response);
      setCurrentConversation(conversation);
    } catch (error) {
      console.error('Error selecting conversation:', error);
    }
  };

  const sendMessage = async (content) => {
    if (!currentConversation) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/conversations/${currentConversation.id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      const councilResults = await safeParseJSON(response);
      
      const updatedResponse = await fetch(`/api/conversations/${currentConversation.id}`);
      const updatedConversation = await safeParseJSON(updatedResponse);
      setCurrentConversation(updatedConversation);
      
      return councilResults;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="app-header">
        <h1>🚀 LLM Council with Gaia Nodes</h1>
        <p>Multiple AI models working together to answer your questions</p>
      </header>

      <div className="main-content">
        <aside className="sidebar">
          <button 
            onClick={createNewConversation} 
            className="btn-primary"
            style={{ width: '100%' }}
          >
            + New Conversation
          </button>
          
          <div className="conversation-list">
            {conversations.map(conv => (
              <div
                key={conv.id}
                className={`conversation-item ${currentConversation?.id === conv.id ? 'active' : ''}`}
                onClick={() => selectConversation(conv.id)}
              >
                <h4>{conv.title}</h4>
                <p>{new Date(conv.updatedAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </aside>

        <main className="chat-container">
          {currentConversation ? (
            <ChatInterface
              conversation={currentConversation}
              onSendMessage={sendMessage}
              loading={loading}
            />
          ) : (
            <div className="welcome-screen">
              <h2>Welcome to LLM Council with Gaia Nodes</h2>
              <p>Start a new conversation to see multiple AI models collaborate on your questions.</p>
              <button 
                onClick={createNewConversation} 
                className="btn-primary"
              >
                Start New Conversation
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;