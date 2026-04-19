import { useState } from 'react';
import ManageEvents from './ManageEvents';
import BudgetRequestForm from '../components/BudgetRequestForm';
import VenueRequestForm from '../components/VenueRequestForm';
import AttendanceManager from '../components/AttendanceManager';
import EventReportForm from '../components/EventReportForm';
import MemberSuggestionsList from '../components/MemberSuggestionsList';

export default function ClubLeadDashboard() {
  const [activeTab, setActiveTab] = useState('events');

  const tabs = [
    { id: 'events', label: '📅 My Events' },
    { id: 'budget', label: '💰 Budget Requests' },
    { id: 'venue', label: '🏢 Venue Requests' },
    { id: 'attendance', label: '✅ Mark Attendance' },
    { id: 'reports', label: '📊 Event Reports' },
    { id: 'suggestions', label: '💡 Member Suggestions' }
  ];

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h2 className="page-title">Club Lead Dashboard</h2>
        <p className="page-subtitle">Manage events, budgets, attendance & reports</p>
      </div>

      {/* Tab Navigation */}
      <div className="form-card" style={{ padding: '8px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`btn ${activeTab === tab.id ? 'btn' : 'btn-ghost'}`}
              onClick={() => setActiveTab(tab.id)}
              style={activeTab === tab.id ? {} : { background: 'transparent', color: 'var(--text)' }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div style={{ marginTop: '24px' }}>
        {activeTab === 'events' && <ManageEvents />}
        {activeTab === 'budget' && <BudgetRequestForm />}
        {activeTab === 'venue' && <VenueRequestForm />}
        {activeTab === 'attendance' && <AttendanceManager />}
        {activeTab === 'reports' && <EventReportForm />}
        {activeTab === 'suggestions' && <MemberSuggestionsList />}
      </div>
    </div>
  );
}