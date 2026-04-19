import { useState, useEffect } from 'react';
import api from '../services/api';

export default function AttendanceManager() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [members, setMembers] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchEvents();
    fetchClubMembers();
  }, []);

  async function fetchEvents() {
    try {
      const { data } = await api.get('/events/my');
      setEvents(data.events || []);
    } catch (err) { console.error(err); }
  }

  async function fetchClubMembers() {
    try {
      const { data } = await api.get('/clubs/my/members');
      setMembers(data.members || []);
    } catch (err) { console.error(err); }
  }

  async function handleMark(userId, status) {
    setAttendance(prev => ({ ...prev, [userId]: status }));
  }

  async function saveAttendance() {
    if (!selectedEventId) {
      setMessage('Please select an event first.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const promises = members.map(member => {
        const status = attendance[member._id] || 'absent';
        return api.post('/attendance/mark', { eventId: selectedEventId, userId: member._id, status });
      });
      await Promise.all(promises);
      setMessage('✅ Attendance saved!');
    } catch (err) {
      setMessage('❌ Error saving attendance');
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(''), 3000);
    }
  }

  return (
    <div className="form-card">
      <h3 className="form-title">✅ Mark Attendance</h3>
      <div className="form-group">
        <label>Select Event</label>
        <select value={selectedEventId} onChange={e => setSelectedEventId(e.target.value)}>
          <option value="">-- Choose an event --</option>
          {events.map(ev => <option key={ev._id} value={ev._id}>{ev.title}</option>)}
        </select>
      </div>
      {selectedEventId && members.length > 0 && (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>Member</th><th>Status</th></tr></thead>
              <tbody>
                {members.map(member => (
                  <tr key={member._id}>
                    <td>{member.name}</td>
                    <td>
                      <select value={attendance[member._id] || 'absent'} onChange={e => handleMark(member._id, e.target.value)}>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="form-actions">
            <button className="btn" onClick={saveAttendance} disabled={saving}>{saving ? 'Saving...' : 'Save Attendance'}</button>
          </div>
        </>
      )}
      {message && <div className="toast toast-success">{message}</div>}
    </div>
  );
}