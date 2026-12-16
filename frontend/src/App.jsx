import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomeSwitch from './pages/HomeSwitch';
import About from './pages/AboutUs';
import Contact from './pages/Contact';
import Request from './pages/RequestForm';
import Donate from './pages/Donate';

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
          <Route path="/" element={<HomeSwitch />} />
          <Route path="/account" element={<ComingSoon title="Account" />} />
          <Route path="/donate" element={<Donate />} />
          <Route path="/request" element={<Request />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/signin" element={<ComingSoon title="Sign in" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;