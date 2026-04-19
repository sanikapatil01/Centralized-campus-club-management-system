import { useEffect, useState } from 'react';
import api from '../services/api';

export default function MemberSuggestionsList() {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuggestions();
  }, []);

  async function fetchSuggestions() {
    try {
      const { data } = await api.get('/suggestions/club');
      setSuggestions(data.suggestions || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }

  async function handleResponse(id, status, comment = '') {
    try {
      await api.put(`/suggestions/${id}`, { status, comment });
      fetchSuggestions();
    } catch (err) { alert('Failed'); }
  }

  if (loading) return <div className="center-loader"><div className="spinner" /></div>;

  return (
    <div className="form-card">
      <h3 className="form-title">💡 Suggestions from Members</h3>
      {suggestions.length === 0 ? (
        <p className="muted">No suggestions yet.</p>
      ) : (
        suggestions.map(s => (
          <div key={s._id} className="event-card" style={{ marginBottom: '12px' }}>
            <h4>{s.title}</h4>
            <p>{s.description}</p>
            <p className="muted">Proposed by: {s.suggestedBy?.name} | {s.proposedDate && `Proposed date: ${new Date(s.proposedDate).toDateString()}`}</p>
            {s.status === 'pending' ? (
              <div className="form-actions">
                <button className="btn btn-sm" onClick={() => handleResponse(s._id, 'approved')}>Approve</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleResponse(s._id, 'rejected', 'Not feasible')}>Reject</button>
              </div>
            ) : (
              <span className={`status-badge status-${s.status}`}>{s.status}</span>
            )}
          </div>
        ))
      )}
    </div>
  );
}