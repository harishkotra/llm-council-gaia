import React from 'react';
import ReactMarkdown from 'react-markdown';

function RankingView({ results, rankings }) {
  if (!results || !rankings) {
    return <div style={{ color: '#999' }}>No ranking data available</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ padding: '1rem', backgroundColor: '#f0f8ff', borderRadius: '0.5rem' }}>
        <h4 style={{ fontWeight: 600, marginBottom: '0.75rem', color: '#1f2937' }}>📊 Aggregate Rankings</h4>
        <ol style={{ listStyle: 'decimal', paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {rankings.map((ranking, index) => (
            <li key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.5rem', borderBottom: '1px solid #e0e0e0' }}>
              <span style={{ fontWeight: 500 }}>{ranking.displayName}</span>
              <span style={{ fontSize: '0.9rem', color: '#666' }}>
                Avg Rank: {ranking.averageRank.toFixed(2)} ({ranking.rankingsCount} votes)
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <h4 style={{ fontWeight: 600, marginBottom: '0.75rem' }}>📝 Detailed Evaluations</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {results.map((result, index) => (
            <div key={index} style={{ padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
              <h5 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{result.displayName}'s Evaluation</h5>
              <div className="prose">
                <ReactMarkdown>{result.rankingText}</ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default RankingView;