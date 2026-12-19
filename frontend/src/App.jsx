import { Routes, Route, Navigate } from 'react-router-dom';

// Shared components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Public & role dashboard pages
import Home from './pages/Home';
import DonorDashboard from './pages/DonorDashboard';
import RequesterDashboard from './pages/RequesterDashboard';
import About from './pages/AboutUs';
import Contact from './pages/Contact';
import Request from './pages/RequestForm';
import Donate from './pages/Donate';

// Authentication and profile pages
import Signup from './pages/SignupPage';
import Login from './pages/LoginPage';
import ProfileSetup from './pages/ProfileSetupPage';
import Profile from './pages/ProfilePage';

// Auth & role guards
import { useAuth } from './auth/AuthContext';
import RequireAuth from './auth/RequireAuth';
import { getHomePathForRole } from './auth/paths';

// Admin portal
import AdminLayout from './components/AdminLayout';
import Overview from './pages/Overview';
import BloodInventory from './pages/BloodInventory';
import BloodTypeRecord from './pages/BloodTypeRecord';
import PatientRequests from './pages/PatientRequests';
import DonationRecord from './pages/DonationRecord';
import DonorDatabase from './pages/DonorDatabase';
import PatientDatabase from './pages/PatientDatabase';

// Renders the right landing/dashboard view for the current account
function RoleHome() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: '5rem 1rem', textAlign: 'center', fontStyle: 'italic' }}>
        Loading Fluidly...
      </div>
    );
  }
  if (!user) return <Home />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'donor') return <DonorDashboard />;
  return <RequesterDashboard />;
}

// Redirects /account to the right page based on authentication and profile state
function AccountRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: '5rem 1rem', textAlign: 'center', fontStyle: 'italic' }}>
        Checking your account...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: '/account' }} />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (!user.profileCompleted) return <Navigate to="/profile-setup" replace />;
  return <Navigate to="/profile" replace />;
}

// Prevents already signed-in users from landing back on Login / Signup forms
function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={getHomePathForRole(user.role)} replace />;
  return children;
}

// Public website layout
function PublicSite() {
  return (
    <div className="app-shell">
      <Navbar />

      <main>
        <Routes>
          {/* Role-aware homepage */}
          <Route path="/" element={<RoleHome />} />
          <Route path="/home" element={<Home />} />

          {/* Public pages */}
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {/* Protected member workflows */}
          <Route
            path="/donate"
            element={
              <RequireAuth>
                <Donate />
              </RequireAuth>
            }
          />
          <Route
            path="/request"
            element={
              <RequireAuth>
                <Request />
              </RequireAuth>
            }
          />

          {/* Authentication pages */}
          <Route path="/signin" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />

          {/* Account and profile pages */}
          <Route path="/account" element={<AccountRedirect />} />
          <Route
            path="/profile-setup"
            element={
              <RequireAuth>
                <ProfileSetup />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Protected admin portal */}
      <Route
        path="/admin"
        element={
          <RequireAuth roles={['admin']}>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Overview />} />
        <Route path="dashboard" element={<Overview />} />
        <Route path="inventory" element={<BloodInventory />} />
        <Route path="inventory/:typeId" element={<BloodTypeRecord />} />
        <Route path="requests" element={<PatientRequests />} />
        <Route path="donations" element={<DonationRecord />} />
        <Route path="donors" element={<DonorDatabase />} />
        <Route path="patients" element={<PatientDatabase />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>

      {/* Public website */}
      <Route path="*" element={<PublicSite />} />
    </Routes>
  );
}

export default App;
