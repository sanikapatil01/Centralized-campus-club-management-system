import { useState, useEffect } from 'react';
import api from '../services/api';

export default function BudgetRequestForm() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => { fetchEvents(); }, []);

  async function fetchEvents() {
    try {
      const { data } = await api.get('/events/my');
      setEvents(data.events || []);
    } catch (err) { console.error(err); }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await api.post('/budget/requests', { eventId: selectedEventId, amount, purpose });
      setMessage('✅ Budget request sent!');
      setSelectedEventId('');
      setAmount('');
      setPurpose('');
    } catch (err) {
      setMessage('❌ Failed to send request');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  }

  return (
    <div className="form-card">
      <h3 className="form-title">💰 Request Budget</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Select Event</label>
          <select value={selectedEventId} onChange={e => setSelectedEventId(e.target.value)} required>
            <option value="">-- Choose an event --</option>
            {events.map(ev => <option key={ev._id} value={ev._id}>{ev.title}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Amount (₹)</label>
          <input type="number" min="0" step="100" value={amount} onChange={e => setAmount(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Purpose</label>
          <textarea rows="2" value={purpose} onChange={e => setPurpose(e.target.value)} required />
        </div>
        {message && <div className="toast toast-success">{message}</div>}
        <button className="btn" type="submit" disabled={loading}>{loading ? 'Sending...' : 'Submit Request'}</button>
      </form>
    </div>
  );
}