import { useEffect } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { useData } from '../data/DataContext.jsx';
import logo from '../assets/logo/logo-white.svg';

const NAV = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/inventory', label: 'Blood Inventory' },
  { to: '/admin/requests', label: 'Patient Requests' },
  { to: '/admin/donations', label: 'Donation Record' },
  { to: '/admin/donors', label: 'Donor Database' },
  { to: '/admin/patients', label: 'Patient Database' },
];

function AdminLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { error, refresh } = useData();
  useScrollTop(pathname);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <Link to="/admin" className="sidebar-brand" aria-label="Fluidly admin overview">
          <img src={logo} alt="Fluidly" />
          <span>Admin Portal</span>
        </Link>

        <nav className="sidebar-nav" aria-label="Admin">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
          <Link to="/home" className="sidebar-link">
            Public Website
          </Link>
        </nav>

        <button type="button" className="sidebar-logout" onClick={handleLogout}>
          Log Out
        </button>
      </aside>

      <div className="admin-main">
        {error && (
          <div
            role="alert"
            style={{
              margin: '1rem 3rem 0',
              padding: '0.85rem 1.25rem',
              borderRadius: '10px',
              background: '#fde4e4',
              color: '#8f0000',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <span>{error}</span>
            <button type="button" className="btn btn-light btn-sm" onClick={refresh}>
              Retry
            </button>
          </div>
        )}
        <Outlet />
      </div>
    </div>
  );
}

function useScrollTop(key) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [key]);
}

export default AdminLayout;
