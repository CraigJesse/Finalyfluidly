import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Button from './Button';
import Avatar from './Avatar';
import { useAuth } from '../auth/AuthContext';
import logo from '../assets/logo/logo-red.svg';

/* NAVBAR COMPONENT (JSX + CSS in one file) */

const css = `
  .navbar {
    position: sticky;
    top: 0;
    z-index: 100;
    background: var(--color-bg);
  }

  .navbar-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-md);
    padding-block: 0 var(--space-sm);
  }

  .navbar-logo img { height: clamp(52px, 4.8vw, 72px); }
  .nav-link { font-size: clamp(1rem, 1.5vw, 1.35rem); }

  .navbar-links {
    display: flex;
    align-items: center;
    gap: var(--space-md);
    list-style: none;
  }

  .nav-link {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    font-family: var(--font-sub);
    font-size: 1rem;
    font-weight: 400;
    color: var(--color-text);
    transition: color var(--transition);
  }

  .nav-link::after {
    content: attr(data-text);
    height: 0;
    visibility: hidden;
    overflow: hidden;
    font-weight: 700;
  }

  .nav-link:hover {
    color: var(--color-blue);
    font-weight: 700;
  }

  .nav-link:active,
  .nav-link.active {
    color: var(--color-primary);
    font-weight: 700;
  }

  .navbar-actions {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
  }

  .navbar-user-chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 4px 14px 4px 5px;
    border-radius: var(--radius-pill);
    background: var(--color-gray);
    color: var(--color-navy);
    font-family: var(--font-sub);
    font-size: 0.9rem;
    font-weight: 600;
    transition: background var(--transition), color var(--transition);
  }

  .navbar-avatar {
    width: 28px;
    height: 28px;
    font-size: 0.78rem;
    background: var(--color-navy);
    color: var(--color-white);
  }

  .navbar-user-chip:hover {
    background: var(--color-navy);
    color: var(--color-white);
  }

  .navbar-user-chip:hover .navbar-avatar {
    background: var(--color-white);
    color: var(--color-navy);
  }

  .navbar-toggle {
    display: none;
    background: none;
    color: var(--color-text);
  }

  @media (max-width: 900px) {
    .navbar-toggle {
      display: block;
    }

    .navbar-user-chip {
      display: none;
    }

    .navbar-links {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      flex-direction: column;
      gap: var(--space-sm);
      padding: var(--space-md);
      background: var(--color-bg);
      box-shadow: var(--shadow-md);
      opacity: 0;
      visibility: hidden;
      transform: translateY(-12px);
      transition: opacity var(--transition), transform var(--transition),
        visibility var(--transition);
    }

    .navbar-links.open {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }
  }
`;

function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { label: 'Home', to: '/' },
    { label: 'Account', to: user ? (user.role === 'admin' ? '/admin' : '/profile-setup') : '/signup' },
    { label: 'Donate', to: '/donate' },
    { label: 'Request', to: '/request' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact us', to: '/contact' },
  ];

  function handleLogout() {
    setOpen(false);
    logout();
    navigate('/login');
  }

  const firstName = user?.fullName?.split(' ')[0] || user?.userId || '';

  return (
    <header className="navbar">
      <style href="fluidly-navbar" precedence="default">
        {css}
      </style>

      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo" onClick={() => setOpen(false)}>
          <img src={logo} alt="Fluidly" />
        </Link>

        <ul className={`navbar-links ${open ? 'open' : ''}`}>
          {links.map((link) => (
            <li key={link.label}>
              <NavLink
                to={link.to}
                data-text={link.label}
                end={link.to === '/'}
                className="nav-link"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="navbar-actions">
          {user ? (
            <>
              <Link
                to={user.role === 'admin' ? '/admin' : '/profile'}
                className="navbar-user-chip"
                title={`Signed in as ${user.role}`}
              >
                <Avatar name={user.fullName || user.userId} className="navbar-avatar" />
                {firstName}
              </Link>
              <Button onClick={handleLogout}>Log out</Button>
            </>
          ) : (
            <Button to="/login">Log in</Button>
          )}

          <button
            className="navbar-toggle"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
