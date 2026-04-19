import { useState, useEffect } from 'react';
import api from '../services/api';

export default function VenueRequestForm() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [venueName, setVenueName] = useState('');
  const [dateNeeded, setDateNeeded] = useState('');
  const [durationHours, setDurationHours] = useState('');
  const [purpose, setPurpose] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    try {
      const { data } = await api.get('/events/my');
      setEvents(data.events || []);
    } catch (err) {
      console.error(err);
    }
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
      await api.post('/venue/requests', {
        eventId: selectedEventId,
        venueName,
        dateNeeded,
        durationHours,
        purpose
      });
      setMessage('✅ Venue request sent!');
      setSelectedEventId('');
      setVenueName('');
      setDateNeeded('');
      setDurationHours('');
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
      <h3 className="form-title">🏢 Request Venue</h3>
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
          <label>Venue Name</label>
          <input value={venueName} onChange={e => setVenueName(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Date Needed</label>
          <input type="datetime-local" value={dateNeeded} onChange={e => setDateNeeded(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Duration (hours)</label>
          <input type="number" min="0.5" step="0.5" value={durationHours} onChange={e => setDurationHours(e.target.value)} />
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