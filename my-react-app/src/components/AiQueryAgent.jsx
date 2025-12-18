import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext'; 
import './AiQueryAgent.css';

const AI_API_URL = 'http://localhost:5000/api/ai/query';

function AiQueryAgent() {
  const { isAdmin } = useAuth(); 
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [sqlQuery, setSqlQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const exampleQueries = [
    "Who owns the most books?",
    "Which is the most owned book?",
    "Show all books read in the novel genre."
  ];

  const handleQuerySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResults(null);
    setSqlQuery('');
    setError(null);

    try {
      const res = await axios.get(AI_API_URL, { params: { query } });
      setResults(res.data.results);
      setSqlQuery(res.data.sql);
    } catch (err) {
      setError(err.response?.data?.msg || 'AI query failed.');
    } finally {
      setLoading(false);
    }
  };

  const renderTable = (data) => {
    if (!data || data.length === 0) {
      return <p className="no-results">No results found.</p>;
    }

    // Filter out 'gener' (case-insensitive) from the keys
    const headers = Object.keys(data[0]).filter(h => h.toLowerCase() !== 'gener');

    return (
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              {headers.map((h) => (
                <th key={h}>{h.replace(/_/g, ' ')}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                {headers.map((h) => (
                  <td key={h}>{row[h]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="ai-agent">
      <p className="subtitle">
        Ask any natural language question about the library database.
      </p>

      <form onSubmit={handleQuerySubmit} className="query-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask anything..."
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Thinking...' : 'Ask AI'}
        </button>
      </form>

      <div className="examples">
        <strong>Examples:</strong>
        {exampleQueries.map((q) => (
          <button key={q} type="button" onClick={() => setQuery(q)}>
            {q}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}

      {results && (
        <div className="results">
          <h3>Results</h3>
          {renderTable(results)}
          
          {isAdmin && (
            <div className="sql-container">
              <span className="sql-label">Generated SQL:</span>
              <code>{sqlQuery || 'N/A'}</code>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AiQueryAgent;