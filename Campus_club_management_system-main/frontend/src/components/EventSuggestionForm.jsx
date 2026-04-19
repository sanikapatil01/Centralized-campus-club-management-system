import { useState } from 'react';
import api from '../services/api';

export default function EventSuggestionForm() {
  const [form, setForm] = useState({ title: '', description: '', proposedDate: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await api.post('/suggestions', form);
      setMessage('✅ Suggestion sent to club lead!');
      setForm({ title: '', description: '', proposedDate: '' });
    } catch (err) {
      setMessage('❌ Failed to send suggestion');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Event Title</label>
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
      </div>
      <div className="form-group">
        <label>Description / Idea</label>
        <textarea rows="2" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
      </div>
      <div className="form-group">
        <label>Proposed Date (optional)</label>
        <input type="date" value={form.proposedDate} onChange={e => setForm({ ...form, proposedDate: e.target.value })} />
      </div>
      {message && <div className="toast toast-success">{message}</div>}
      <button className="btn" type="submit" disabled={loading}>{loading ? 'Sending...' : 'Suggest Event'}</button>
    </form>
  );
}