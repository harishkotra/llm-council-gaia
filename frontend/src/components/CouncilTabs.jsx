import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';

function CouncilTabs({ results }) {
  const [activeTab, setActiveTab] = useState(0);

  if (!results || results.length === 0) {
    return <div style={{ color: '#999' }}>No responses available</div>;
  }

  return (
    <div>
      <div className="stage-tabs">
        {results.map((result, index) => (
          <button
            key={index}
            className={`stage-tab ${activeTab === index ? 'active' : ''}`}
            onClick={() => setActiveTab(index)}
          >
            {result.displayName}
          </button>
        ))}
      </div>
      
      <div style={{ padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
        {results[activeTab] && (
          <div>
            <h4 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{results[activeTab].displayName}</h4>
            <div className="prose">
              <ReactMarkdown>{results[activeTab].response}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CouncilTabs;