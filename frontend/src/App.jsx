import { Routes, Route, Navigate } from 'react-router-dom';

// Shared components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Public pages
import HomeSwitch from './pages/HomeSwitch';
import About from './pages/AboutUs';
import Contact from './pages/Contact';
import Request from './pages/RequestForm';
import Donate from './pages/Donate';

// Authentication and profile pages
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

// Public website layout
function PublicSite() {
  return (
    <div className="app-shell">
      <Navbar />

      <main>
        <Routes>
          {/* Homepage */}
          <Route path="/" element={<HomeSwitch />} />

          {/* Public pages */}
          <Route path="/donate" element={<Donate />} />
          <Route path="/request" element={<Request />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {/* Authentication pages */}
          <Route path="/signin" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Account and profile pages */}
          <Route path="/account" element={<ProfileSetup />} />
          <Route path="/profile-setup" element={<ProfileSetup />} />
          <Route path="/profile" element={<Profile />} />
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
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Overview />} />

        <Route
          path="dashboard"
          element={<Overview />}
        />

        <Route
          path="inventory"
          element={<BloodInventory />}
        />

        <Route
          path="inventory/:typeId"
          element={<BloodTypeRecord />}
        />

        <Route
          path="requests"
          element={<PatientRequests />}
        />

        <Route
          path="donations"
          element={<DonationRecord />}
        />

        <Route
          path="donors"
          element={<DonorDatabase />}
        />

        <Route
          path="patients"
          element={<PatientDatabase />}
        />

        <Route
          path="*"
          element={<Navigate to="/admin" replace />}
        />
      </Route>

      {/* Public website */}
      <Route path="*" element={<PublicSite />} />
    </Routes>
  );
}

export default App;