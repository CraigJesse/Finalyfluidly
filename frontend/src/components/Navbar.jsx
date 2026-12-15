import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Button from './Button';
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

  /* Default link look */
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

  /* Invisible bold copy of the text reserves its width,
     so neighbors don't shift when a link turns bold */
  .nav-link::after {
    content: attr(data-text);
    height: 0;
    visibility: hidden;
    overflow: hidden;
    font-weight: 700;
  }

  /* Hover: bold and blue */
  .nav-link:hover {
    color: var(--color-blue);
    font-weight: 700;
  }

  /* Clicked (pressed) or current page: bold and red.
     Placed after :hover so red wins on the active page. */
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

  /* Hamburger is hidden on desktop */
  .navbar-toggle {
    display: none;
    background: none;
    color: var(--color-text);
  }

  @media (max-width: 900px) {
    .navbar-toggle {
      display: block;
    }

    /* Links become a dropdown under the navbar,
       hidden by default and slid in when ".open" is added */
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

// Nav items in one list, so adding or renaming a link is a one-line change
const links = [
  { label: 'Home', to: '/' },
  { label: 'Account', to: '/account' },
  { label: 'Donate', to: '/donate' },
  { label: 'Request', to: '/request' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact us', to: '/contact' },
];

function Navbar() {
  // Tracks whether the mobile menu is open
  const [open, setOpen] = useState(false);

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
            <li key={link.to}>
              <NavLink
                to={link.to}
                data-text={link.label} /* feeds the hidden bold copy in the CSS */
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
          <Button to="/signin">Sign in</Button>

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