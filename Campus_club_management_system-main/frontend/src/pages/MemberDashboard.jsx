import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../services/auth';
import EventSuggestionForm from '../components/EventSuggestionForm';
import NotificationBell from '../components/NotificationBell';

export default function MemberDashboard() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRegistrations();
    fetchAttendanceHistory();
  }, []);

  async function fetchRegistrations() {
    try {
      const { data } = await api.get('/registrations/me');
      setRegistrations(data.registrations || []);
    } catch (err) { console.error(err); }
  }

  async function fetchAttendanceHistory() {
    try {
      const { data } = await api.get('/attendance/my');
      setAttendanceHistory(data.attendance || []);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-hero">
        <div className="dashboard-avatar">{user?.name?.charAt(0)}</div>
        <div className="dashboard-welcome">
          <h2>Welcome, {user?.name} 👋</h2>
          <p className="muted">Member Dashboard</p>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '32px' }}>
        <NotificationBell />

        {/* Suggest Event */}
        <div className="form-card">
          <h3 className="form-title">💡 Suggest an Event</h3>
          <EventSuggestionForm />
        </div>

        {/* My Upcoming Events */}
        <div>
          <div className="section-header">
            <h3 className="section-title">🎟️ My Upcoming Events</h3>
            <Link to="/events" className="btn btn-sm btn-ghost">Browse More</Link>
          </div>
          {registrations.length === 0 ? (
            <p className="muted">You haven't registered for any events yet.</p>
          ) : (
            <div className="events-grid">
              {registrations.map(reg => {
                const ev = reg.eventId;
                if (!ev) return null;
                return (
                  <div key={reg._id} className="event-card">
                    <h4>{ev.title}</h4>
                    <p className="muted">{new Date(ev.date).toLocaleString()}</p>
                    <Link to={`/events/${ev._id}`} className="btn btn-sm">View</Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Attendance History */}
        <div>
          <div className="section-header">
            <h3 className="section-title">✅ My Attendance</h3>
          </div>
          {loading ? (
            <div className="center-loader"><div className="spinner" /></div>
          ) : attendanceHistory.length === 0 ? (
            <p className="muted">No attendance records yet.</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Event</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {attendanceHistory.map(a => (
                    <tr key={a._id}>
                      <td>{a.eventId?.title || 'Event'}</td>
                      <td><span className={`status-badge status-${a.status}`}>{a.status}</span></td>
                      <td>{new Date(a.markedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}