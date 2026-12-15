import { Routes, Route, Navigate } from 'react-router-dom';

// your existing pages (adjust paths below to match your real routes)
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import ProfileSetupPage from './pages/ProfileSetupPage.jsx';

// admin portal
import RequireAuth from './auth/RequireAuth.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import Overview from './pages/Overview.jsx';
import BloodInventory from './pages/BloodInventory.jsx';
import BloodTypeRecord from './pages/BloodTypeRecord.jsx';
import PatientRequests from './pages/PatientRequests.jsx';
import DonationRecord from './pages/DonationRecord.jsx';
import DonorDatabase from './pages/DonorDatabase.jsx';
import PatientDatabase from './pages/PatientDatabase.jsx';

export default function App() {
  return (
    <Routes>
      {/* ---- your existing routes ---- */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/profile-setup" element={<ProfileSetupPage />} />

      {/* ---- admin portal (needs admin login) ---- */}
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
    </Routes>
  );
}
