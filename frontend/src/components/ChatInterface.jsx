import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import CouncilTabs from './CouncilTabs';
import RankingView from './RankingView';
import FinalResponse from './FinalResponse';

function ChatInterface({ conversation, onSendMessage, loading }) {
  const [input, setInput] = useState('');
  const [currentStage, setCurrentStage] = useState('stage1');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation.messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');

    try {
      await onSendMessage(userMessage);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getLastCouncilResults = () => {
    if (!conversation.messages.length) return null;
    
    const lastMessage = conversation.messages[conversation.messages.length - 1];
    if (lastMessage.role === 'assistant' && lastMessage.councilResults) {
      return lastMessage.councilResults;
    }
    
    return null;
  };

  const councilResults = getLastCouncilResults();

  return (
    <div className="chat-container">
      <div className="messages-area">
        {conversation.messages.map((message) => (
          <div key={message.id} className={`message ${message.role}`}>
            <div className="message-avatar">
              {message.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className="message-content">
              {message.role === 'user' ? (
                <p>{message.content}</p>
              ) : (
                <div>
                  <div className="prose">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                  {message.councilResults && (
                    <div className="council-results">
                      <div className="stage-tabs">
                        <button
                          className={`stage-tab ${currentStage === 'stage1' ? 'active' : ''}`}
                          onClick={() => setCurrentStage('stage1')}
                        >
                          Individual Responses
                        </button>
                        <button
                          className={`stage-tab ${currentStage === 'stage2' ? 'active' : ''}`}
                          onClick={() => setCurrentStage('stage2')}
                        >
                          Peer Rankings
                        </button>
                        <button
                          className={`stage-tab ${currentStage === 'stage3' ? 'active' : ''}`}
                          onClick={() => setCurrentStage('stage3')}
                        >
                          Final Synthesis
                        </button>
                      </div>

                      {currentStage === 'stage1' && (
                        <CouncilTabs results={message.councilResults.stage1} />
                      )}
                      {currentStage === 'stage2' && (
                        <RankingView 
                          results={message.councilResults.stage2}
                          rankings={message.councilResults.metadata.aggregateRankings}
                        />
                      )}
                      {currentStage === 'stage3' && (
                        <FinalResponse result={message.councilResults.stage3} />
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="message assistant">
            <div className="message-avatar loading-spinner">
              <Loader2 size={16} />
            </div>
            <div className="message-content">
              <p>The council is deliberating...</p>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="input-area">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask your question to the council..."
          disabled={loading}
          rows="3"
        />
        <button 
          onClick={handleSend} 
          disabled={!input.trim() || loading}
          className="send-button"
        >
          {loading ? <Loader2 size={20} className="loading-spinner" /> : <Send size={20} />}
        </button>
      </div>
    </div>
  );
}

export default ChatInterface;