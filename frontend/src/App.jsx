import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Signup from './pages/SignupPage';
import Login from './pages/LoginPage';
import ProfileSetup from './pages/ProfileSetupPage';
import Profile from './pages/ProfilePage';

// Admin portal
import RequireAuth from './auth/RequireAuth';
import AdminLayout from './components/AdminLayout';
import Overview from './pages/Overview';
import BloodInventory from './pages/BloodInventory';
import BloodTypeRecord from './pages/BloodTypeRecord';
import PatientRequests from './pages/PatientRequests';
import DonationRecord from './pages/DonationRecord';
import DonorDatabase from './pages/DonorDatabase';
import PatientDatabase from './pages/PatientDatabase';

// Temporary page for links whose design isn't built yet.
// Replace each with a real page file as it gets built.
function ComingSoon({ title }) {
  return (
    <section className="container" style={{ padding: 'var(--space-xl) 0' }}>
      <h1>{title}</h1>
      <p>This page is coming soon.</p>
    </section>
  );
}

// Your public website: Navbar and Footer wrap every page; only the middle changes by URL.
function PublicSite() {
  return (
    <div className="app-shell">
      <Navbar />
      <main>
        <Routes>
          {/* Homepage */}
          <Route path="/" element={<Home />} />

          {/* Authentication pages */}
          <Route path="/signin" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Account and profile pages */}
          <Route path="/account" element={<ProfileSetup />} />
          <Route path="/profile-setup" element={<ProfileSetup />} />
          <Route path="/profile" element={<Profile />} />

          {/* Other pages - under development */}
          <Route path="/donate" element={<ComingSoon title="Donate" />} />
          <Route path="/request" element={<ComingSoon title="Request" />} />
          <Route path="/about" element={<ComingSoon title="About Us" />} />
          <Route path="/contact" element={<ComingSoon title="Contact us" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Admin portal: needs admin login, no public navbar/footer */}
      <Route
        path="/admin"
        element={
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Overview />} />
        <Route path="inventory" element={<BloodInventory />} />
        <Route path="inventory/:typeId" element={<BloodTypeRecord />} />
        <Route path="requests" element={<PatientRequests />} />
        <Route path="donations" element={<DonationRecord />} />
        <Route path="donors" element={<DonorDatabase />} />
        <Route path="patients" element={<PatientDatabase />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>

      {/* Everything else is the public website */}
      <Route path="*" element={<PublicSite />} />
    </Routes>
  );
}

export default App;