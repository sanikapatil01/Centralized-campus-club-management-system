import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import EventsList from "./pages/EventsList.jsx";
import EventDetails from "./pages/EventDetails.jsx";
import ManageEvents from "./pages/ManageEvents.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import AdminEvents from "./pages/AdminEvents.jsx";


// Import new components (create these files or comment out if not ready)
import CoordinatorDashboard from "./pages/CoordinatorDashboard.jsx";
import ClubLeadDashboard from "./pages/ClubLeadDashboard.jsx";
import MemberDashboard from "./pages/MemberDashboard.jsx";
import MemberSuggestions from "./pages/MemberSuggestions.jsx";

export default function App() {
  return (
    <div className="container">
      <Navbar />

      <main>
        <Routes>
          {/* default route */}
          <Route
            path="/"
            element={<Navigate to="/events" replace />}
          />

          {/* public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/events" element={<EventsList />} />
          <Route path="/events/:id" element={<EventDetails />} />

          {/* protected dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* organizer + admin */}
          <Route
            path="/organizer/events"
            element={
              <ProtectedRoute roles={["organizer", "admin"]}>
                <ManageEvents />
              </ProtectedRoute>
            }
          />

          {/* admin only */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/events"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminEvents />
              </ProtectedRoute>
            }
          />

          {/* NEW: Coordinator Dashboard */}
          <Route
            path="/coordinator/dashboard"
            element={
              <ProtectedRoute roles={["coordinator"]}>
                <CoordinatorDashboard />
              </ProtectedRoute>
            }
          />

          {/* NEW: Club Lead Dashboard (organizer) */}
          <Route
            path="/lead/dashboard"
            element={
              <ProtectedRoute roles={["organizer"]}>
                <ClubLeadDashboard />
              </ProtectedRoute>
            }
          />

          {/* NEW: Member Suggestions */}
          <Route
            path="/member/suggestions"
            element={
              <ProtectedRoute roles={["student"]}>
                <MemberSuggestions />
              </ProtectedRoute>
            }
          />
<Route path="/coordinator/dashboard" element={<ProtectedRoute roles={['coordinator']}><CoordinatorDashboard /></ProtectedRoute>} />
<Route path="/member/dashboard" element={<ProtectedRoute roles={['student']}><MemberDashboard /></ProtectedRoute>} />
<Route path="/member/suggestions" element={<ProtectedRoute roles={['student']}><MemberSuggestions /></ProtectedRoute>} />
          {/* fallback */}
          <Route path="*" element={<Navigate to="/events" replace />} />
        </Routes>
      </main>
    </div>
  );
}

