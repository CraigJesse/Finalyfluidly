import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Signup from './pages/SignupPage';
import Login from './pages/LoginPage';
import ProfileSetup from './pages/ProfileSetupPage';
import Profile from './pages/ProfilePage';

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

// Navbar and Footer wrap every page; only the middle changes by URL.
function App() {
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

export default App;