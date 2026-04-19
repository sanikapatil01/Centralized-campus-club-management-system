import { useState, useEffect } from 'react';
import api from '../services/api';

export default function EventReportForm() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [actualAttendees, setActualAttendees] = useState('');
  const [summary, setSummary] = useState('');
  const [expenses, setExpenses] = useState([{ description: '', amount: '' }]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => { fetchEvents(); }, []);

  async function fetchEvents() {
    try {
      const { data } = await api.get('/events/my');
      setEvents(data.events || []);
    } catch (err) {
      console.error('Fetch events error:', err);
      setMessage('❌ Failed to load events');
    }
  }

  function addExpense() { setExpenses([...expenses, { description: '', amount: '' }]); }
  function updateExpense(index, field, value) {
    const newExpenses = [...expenses];
    newExpenses[index][field] = value;
    setExpenses(newExpenses);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedEventId) {
      setMessage('Please select an event.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      await api.post('/event-reports', {
        eventId: selectedEventId,
        actualAttendees,
        summary,
        expenses: expenses.filter(e => e.description && e.amount)
      });
      setMessage('✅ Report submitted!');
      setSelectedEventId('');
      setActualAttendees('');
      setSummary('');
      setExpenses([{ description: '', amount: '' }]);
    } catch (err) {
      setMessage('❌ Failed to submit report');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  }

  return (
    <div className="form-card">
      <h3 className="form-title">📊 Submit Event Report</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Select Event</label>
          <select value={selectedEventId} onChange={e => setSelectedEventId(e.target.value)} required>
            <option value="">-- Choose an event --</option>
            {events.map(ev => <option key={ev._id} value={ev._id}>{ev.title}</option>)}
          </select>
          {events.length === 0 && <p className="muted">No events found. Create one first.</p>}
        </div>
        <div className="form-group">
          <label>Actual Attendees</label>
          <input type="number" min="0" value={actualAttendees} onChange={e => setActualAttendees(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Summary / Highlights</label>
          <textarea rows="3" value={summary} onChange={e => setSummary(e.target.value)} required />
        </div>
        <label>Expenses</label>
        {expenses.map((exp, idx) => (
          <div key={idx} className="form-grid" style={{ marginBottom: '8px' }}>
            <input placeholder="Description" value={exp.description} onChange={e => updateExpense(idx, 'description', e.target.value)} />
            <input type="number" placeholder="Amount (₹)" value={exp.amount} onChange={e => updateExpense(idx, 'amount', e.target.value)} />
          </div>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={addExpense}>+ Add Expense</button>
        {message && <div className="toast toast-success">{message}</div>}
        <div className="form-actions">
          <button className="btn" type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit Report'}</button>
        </div>
      </form>
    </div>
  );
}