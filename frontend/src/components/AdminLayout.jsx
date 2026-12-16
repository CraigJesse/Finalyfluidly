import { useEffect } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import logo from '../assets/logo/logo-white.svg';

/* ------------------------------------------------------------------
   ADMIN LAYOUT

   Red sidebar on the left, white page header on top, page content below.
   Each page sets its own title through the <PageHeader /> component.
------------------------------------------------------------------- */

const NAV = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/inventory', label: 'Blood Inventory' },
  { to: '/admin/requests', label: 'Patient Requests' },
  { to: '/admin/donations', label: 'Donation Record' },
  { to: '/admin/donors', label: 'Donor Database' },
  { to: '/admin/patients', label: 'Patient Database' },
];

function AdminLayout() {
  // Scroll back to the top whenever the page changes
  const { pathname } = useLocation();
  useScrollTop(pathname);

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <Link to="/" className="sidebar-brand" aria-label="Fluidly home">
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
        </nav>
      </aside>

      <div className="admin-main">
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
