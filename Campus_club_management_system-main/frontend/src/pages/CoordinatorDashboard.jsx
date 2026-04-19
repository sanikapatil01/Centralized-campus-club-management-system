import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../services/auth';

export default function CoordinatorDashboard() {
  const { user } = useAuth();
  const [budgetRequests, setBudgetRequests] = useState([]);
  const [venueRequests, setVenueRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [eventReports, setEventReports] = useState([]);

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  async function fetchPendingRequests() {
    try {
      const [budgetRes, venueRes, reportsRes] = await Promise.all([
        api.get('/budget/requests/pending'),
        api.get('/venue/requests/pending'),
        api.get('/event-reports/club')
      ]);
      setBudgetRequests(budgetRes.data.requests || []);
      setVenueRequests(venueRes.data.requests || []);
      setEventReports(reportsRes.data.reports || []);
    } catch (err) {
      console.error(err);
      setMessage('Failed to load pending requests');
    } finally {
      setLoading(false);
    }
  }

  async function handleBudgetDecision(id, status, comment = '') {
    try {
      await api.put(`/budget/${id}`, { status, comment });
      setMessage(`Budget request ${status}`);
      fetchPendingRequests();
    } catch (err) {
      setMessage('Failed to update');
    }
  }

  async function handleVenueDecision(id, status, feedback = '') {
    try {
      await api.put(`/venue/${id}`, { status, feedback });
      setMessage(`Venue request ${status}`);
      fetchPendingRequests();
    } catch (err) {
      setMessage('Failed to update');
    }
  }

  if (loading) return <div className="center-loader"><div className="spinner" /></div>;

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h2 className="page-title">Coordinator Dashboard</h2>
        <p className="page-subtitle">Pending approvals for your club</p>
      </div>

      {message && <div className="toast toast-success">{message}</div>}

      {/* Budget Requests */}
      <div className="form-card">
        <h3 className="form-title">💰 Pending Budget Requests</h3>
        {budgetRequests.length === 0 && <p className="muted">No pending budget requests.</p>}
        {budgetRequests.map(req => (
          <div key={req._id} className="event-card">
            <p><strong>₹{req.amount}</strong> – {req.purpose}</p>
            <p>Event: {req.eventId?.title || 'General'} | Requested by: {req.requestedBy?.name}</p>
            <div className="form-actions">
              <button className="btn btn-sm" onClick={() => handleBudgetDecision(req._id, 'coordinator_approved', 'Approved by coordinator')}>Approve</button>
              <button className="btn btn-sm btn-danger" onClick={() => handleBudgetDecision(req._id, 'rejected', 'Budget too high')}>Reject</button>
            </div>
          </div>
        ))}
      </div>

      {/* Venue Requests */}
      <div className="form-card">
        <h3 className="form-title">🏢 Pending Venue Requests</h3>
        {venueRequests.length === 0 && <p className="muted">No pending venue requests.</p>}
        {venueRequests.map(req => (
          <div key={req._id} className="event-card">
            <p><strong>{req.venueName}</strong> – {req.dateNeeded ? new Date(req.dateNeeded).toLocaleDateString() : 'TBD'}</p>
            <p>Event: {req.eventId?.title || 'General'} | Requested by: {req.requestedBy?.name}</p>
            <div className="form-actions">
              <button className="btn btn-sm" onClick={() => handleVenueDecision(req._id, 'coordinator_approved', 'Venue approved')}>Approve</button>
              <button className="btn btn-sm btn-danger" onClick={() => handleVenueDecision(req._id, 'rejected', 'Not available')}>Reject</button>
            </div>
          </div>
        ))}
      </div>
      {/* Event Reports */}
<div className="form-card">
  <h3 className="form-title">📊 Submitted Event Reports</h3>
  {eventReports.length === 0 && <p className="muted">No event reports submitted yet.</p>}
  {eventReports.map(report => (
    <div key={report._id} className="event-card">
      <p><strong>{report.eventId?.title}</strong></p>
      <p>Attendees: {report.actualAttendees} | Total Expense: ₹{report.totalExpense}</p>
      <p>Summary: {report.summary}</p>
      <p className="muted">Submitted on: {new Date(report.submittedAt).toLocaleDateString()}</p>
    </div>
  ))}
</div>
    </div>
  );
}