import React, { useState, useEffect } from 'react';

export default function App() {
  const [codeSnippet, setCodeSnippet] = useState(`function calculateTotal(items) {
    let total;
    for (var i = 0; i <= items.length; i++) {
        total = total + items[i].price;
    }
    return total;
}`);
  const [language, setLanguage] = useState('javascript');
  const [loading, setLoading] = useState(false);
  const [reviewResult, setReviewResult] = useState(null);
  const [error, setError] = useState('');
  
  // 📜 History States
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // 🔄 Fetch Past Reviews from MongoDB on Load
  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch('http://localhost:5000/api/reviews');
      const data = await res.json();
      if (data.success) {
        setHistory(data.data);
      }
    } catch (err) {
      console.error('Failed to load history', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // 🚀 Call AI Review API
  const handleReviewCode = async () => {
    if (!codeSnippet.trim()) return;

    setLoading(true);
    setError('');
    setReviewResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codeSnippet, language })
      });

      const data = await response.json();

      if (data.success) {
        setReviewResult(data.data.aiAnalysis);
        fetchHistory(); // Refresh history list after new save!
      } else {
        setError(data.message || 'Failed to analyze code.');
      }
    } catch (err) {
      console.error(err);
      setError('Server down lag raha hai! Check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityBadge = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return { bg: '#FEE2E2', text: '#DC2626', border: '#FCA5A5', icon: '🔴' };
      case 'warning':
        return { bg: '#FEF3C7', text: '#D97706', border: '#FCD34D', icon: '🟡' };
      default:
        return { bg: '#E0F2FE', text: '#0284C7', border: '#BAE6FD', icon: '🔵' };
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>🤖 AI Code Reviewer</h1>
        <p style={styles.subtitle}>Instant, Automated Senior Engineer Code Audits</p>
      </header>

      <div style={styles.workspace}>
        {/* Left Side: Code Editor */}
        <div style={styles.editorSection}>
          <div style={styles.toolbar}>
            <label style={styles.label}>Language:</label>
            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value)}
              style={styles.select}
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>

          <textarea
            style={styles.textarea}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            placeholder="Paste code snippet..."
            rows={14}
          />

          <button 
            style={{ ...styles.button, opacity: loading ? 0.7 : 1 }} 
            onClick={handleReviewCode}
            disabled={loading}
          >
            {loading ? '🤖 Analyzing Code Quality...' : '✨ Review Code'}
          </button>
        </div>

        {/* Right Side: AI Output */}
        <div style={styles.resultSection}>
          {loading && (
            <div style={styles.placeholderBox}>
              <p>🤖 Real Llama-3 AI reviewing your code...</p>
            </div>
          )}

          {error && (
            <div style={{ ...styles.placeholderBox, color: '#DC2626' }}>
              <p>⚠️ {error}</p>
            </div>
          )}

          {!loading && !reviewResult && !error && (
            <div style={styles.placeholderBox}>
              <p>👈 Paste your code on the left and click <b>"Review Code"</b>!</p>
            </div>
          )}

          {reviewResult && (
            <div style={styles.resultsContainer}>
              <div style={styles.summaryCard}>
                <h3>📋 Executive Summary</h3>
                <p>{reviewResult.summary}</p>
              </div>

              <h3 style={{ marginTop: '15px' }}>
                🔍 Detected Issues ({reviewResult.bugs?.length || 0})
              </h3>

              {reviewResult.bugs?.map((bug, index) => {
                const badge = getSeverityBadge(bug.severity);
                return (
                  <div key={index} style={styles.bugCard}>
                    <div style={styles.bugHeader}>
                      <span><b>📍 Line {bug.line}</b></span>
                      <span style={{
                        backgroundColor: badge.bg,
                        color: badge.text,
                        border: `1px solid ${badge.border}`,
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}>
                        {badge.icon} {bug.severity}
                      </span>
                    </div>
                    <p style={{ margin: '4px 0', fontSize: '14px' }}><b>Issue:</b> {bug.issue}</p>
                    <div style={styles.fixBox}>
                      <span style={{ fontSize: '12px', color: '#16A34A', fontWeight: 'bold' }}>💡 Fix:</span>
                      <pre style={styles.fixCode}>{bug.fix}</pre>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 📜 Bottom History Drawer / Section */}
      <div style={styles.historySection}>
        <h3>📜 Recent Database Audits ({history.length})</h3>
        {loadingHistory ? (
          <p style={{ color: '#6B7280' }}>Loading past audits from MongoDB...</p>
        ) : (
          <div style={styles.historyGrid}>
            {history.map((item) => (
              <div 
                key={item._id} 
                style={styles.historyCard}
                onClick={() => {
                  setCodeSnippet(item.codeSnippet);
                  setLanguage(item.language || 'javascript');
                  setReviewResult(item.aiAnalysis);
                }}
              >
                <div style={styles.historyCardHeader}>
                  <span style={styles.langTag}>{item.language?.toUpperCase() || 'CODE'}</span>
                  <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p style={styles.historySummary}>
                  {item.aiAnalysis?.summary ? item.aiAnalysis.summary.substring(0, 80) + '...' : 'Review record'}
                </p>
                <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: '600' }}>Click to Load ↗</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: '1200px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif', color: '#1F2937' },
  header: { textAlign: 'center', marginBottom: '25px' },
  title: { fontSize: '2.2rem', margin: 0 },
  subtitle: { color: '#6B7280', marginTop: '5px' },
  workspace: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  editorSection: { display: 'flex', flexDirection: 'column', gap: '10px' },
  toolbar: { display: 'flex', alignItems: 'center', gap: '10px' },
  label: { fontWeight: 'bold' },
  select: { padding: '6px 12px', borderRadius: '6px', border: '1px solid #D1D5DB' },
  textarea: { width: '100%', padding: '12px', fontFamily: 'monospace', fontSize: '13px', borderRadius: '8px', border: '1px solid #D1D5DB', backgroundColor: '#1E293B', color: '#F8FAFC', boxSizing: 'border-box' },
  button: { padding: '12px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
  resultSection: { minHeight: '380px', backgroundColor: '#F9FAFB', borderRadius: '8px', border: '1px solid #E5E7EB', padding: '16px' },
  placeholderBox: { height: '100%', minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', textAlign: 'center' },
  resultsContainer: { display: 'flex', flexDirection: 'column', gap: '10px' },
  summaryCard: { backgroundColor: '#EFF6FF', borderLeft: '4px solid #2563EB', padding: '10px 14px', borderRadius: '4px' },
  bugCard: { backgroundColor: '#FFF', border: '1px solid #E5E7EB', borderRadius: '8px', padding: '12px' },
  bugHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  fixBox: { backgroundColor: '#F0FDF4', padding: '6px 10px', borderRadius: '6px', marginTop: '6px' },
  fixCode: { margin: '2px 0 0 0', fontFamily: 'monospace', fontSize: '12px', color: '#15803D' },
  historySection: { marginTop: '40px', borderTop: '2px solid #E5E7EB', paddingTop: '20px' },
  historyGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px', marginTop: '10px' },
  historyCard: { backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '8px', padding: '12px', cursor: 'pointer', transition: 'all 0.2s' },
  historyCardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' },
  langTag: { backgroundColor: '#E0E7FF', color: '#3730A3', fontSize: '10px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '4px' },
  historySummary: { fontSize: '12px', color: '#4B5563', margin: '4px 0 8px 0' }
};