import React from 'react';
import ReactMarkdown from 'react-markdown';

function FinalResponse({ result }) {
  if (!result) {
    return <div style={{ color: '#999' }}>No final response available</div>;
  }

  return (
    <div style={{ padding: '1rem', backgroundColor: '#f0f8ff', borderRadius: '0.5rem', border: '1px solid #e0e0e0' }}>
      <div style={{ marginBottom: '0.75rem' }}>
        <h4 style={{ fontWeight: 600, color: '#1f2937' }}>🎯 Final Response by {result.displayName} (Chairman)</h4>
      </div>
      <div className="prose">
        <ReactMarkdown>{result.response}</ReactMarkdown>
      </div>
    </div>
  );
}

export default FinalResponse;