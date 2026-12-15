import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Button from './Button';
import logo from '../assets/logo/logo-red.svg';

/* navbar components */

const css = `
  /* Stays pinned to the top while scrolling */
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
    padding-block: var(--space-sm);
  }

  .navbar-logo img {
    height: 48px;
    width: auto;
  }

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
    font-size: 1rem;
    color: var(--color-text);
    transition: color var(--transition);
  }

  /* Invisible bold copy of the text reserves its width,
     so links don't shift when they turn bold on hover */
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

  /* Clicked (pressed) or current page: turns red.
     Placed after :hover so red wins on the active page. */
  .nav-link:active,
  .nav-link.active {
    color: var(--color-primary);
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

  /* Mobile and small tablets */
  @media (max-width: 900px) {
    .navbar-toggle {
      display: block;
    }

    /* Links become a dropdown panel under the navbar,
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
      {/* "href" is the unique id that lets React load this style only once */}
      <style href="fluidly-navbar" precedence="default">
        {css}
      </style>

      <div className="container navbar-inner">
        {/* Logo links back to the homepage */}
        <Link to="/" className="navbar-logo" onClick={() => setOpen(false)}>
          <img src={logo} alt="Fluidly" />
        </Link>

        <ul className={`navbar-links ${open ? 'open' : ''}`}>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                data-text={link.label}
                end={link.to === '/'} /* stops Home from always being active */
                className="nav-link"
                onClick={() => setOpen(false)} /* closes the mobile menu after a tap */
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="navbar-actions">
          <Button to="/signin">Sign in</Button>

          {/* Hamburger button: only visible on small screens */}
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