// Central router: splits routes into Public, Platform Admin, and Protected Organization portals
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './components/AdminLayout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import OrganizationProfile from './pages/OrganizationProfile';
import EventList from './pages/events/EventList';
import CreateEvent from './pages/events/CreateEvent';
import EditEvent from './pages/events/EditEvent';
import EventDetail from './pages/events/EventDetail';
import LandingPageBuilder from './pages/events/LandingPageBuilder';
import FormBuilder from './pages/events/FormBuilder';
import TicketsPage from './pages/events/TicketsPage';
import Participants from './pages/events/Participants';
import ParticipantDetail from './pages/events/ParticipantDetail';
import EventStats from './pages/events/EventStats';
import PublicEventPage from './pages/public/PublicEventPage';
import PublicEventsList from './pages/public/PublicEventsList';
import RegistrationConfirmed from './pages/public/RegistrationConfirmed';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Public: no login, no organizer layout */}
          <Route path="/" element={<PublicEventsList />} />
          <Route path="/explore" element={<PublicEventsList />} />
          <Route path="/event/:slug" element={<PublicEventPage />} />
          <Route path="/event/:slug/confirmed" element={<RegistrationConfirmed />} />

          {/* Platform Admin */}
          <Route
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<OrganizationProfile />} />
            <Route path="/events" element={<EventList />} />
            <Route path="/events/new" element={<CreateEvent />} />
            <Route path="/events/:id" element={<EventDetail />} />
            <Route path="/events/:id/edit" element={<EditEvent />} />
            <Route path="/events/:id/landing" element={<LandingPageBuilder />} />
            <Route path="/events/:id/form" element={<FormBuilder />} />
            <Route path="/events/:id/tickets" element={<TicketsPage />} />
            <Route path="/events/:id/participants" element={<Participants />} />
            <Route path="/events/:id/participants/:regId" element={<ParticipantDetail />} />
            <Route path="/events/:id/stats" element={<EventStats />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
