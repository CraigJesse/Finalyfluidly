import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import DonorDashboard from './pages/DonorDashboard';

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
          <Route path="/" element={<Home />} />
          <Route path="/account" element={<DonorDashboard />} />
          <Route path="/donate" element={<ComingSoon title="Donate" />} />
          <Route path="/request" element={<ComingSoon title="Request" />} />
          <Route path="/about" element={<ComingSoon title="About Us" />} />
          <Route path="/contact" element={<ComingSoon title="Contact us" />} />
          <Route path="/signin" element={<ComingSoon title="Sign in" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;