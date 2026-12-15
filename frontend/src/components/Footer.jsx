import { Link } from 'react-router-dom';
import { SiGmail } from 'react-icons/si';
import { FaFacebook } from 'react-icons/fa';
import logo from '../assets/logo/logo-white.svg';

/*  FOOTER COMPONENT (JSX + CSS in one file) */

const css = `
  .footer {
    background: var(--color-primary);
    color: var(--color-white);
    padding-top: var(--space-lg);
  }

  .footer-grid {
    display: grid;
    grid-template-columns: 1.2fr 1.4fr 1.2fr;
    gap: var(--space-lg);
    align-items: start;
  }

  .footer-logo img {
    height: 64px;
    width: auto;
  }

  .footer-slogan {
    font-family: var(--font-heading);
    font-size: 1.6rem;
    line-height: 1.15;
    margin-top: var(--space-sm);
    max-width: 260px;
  }

  /* Page links: 3 columns, 2 rows */
  .footer-links {
    display: grid;
    grid-template-columns: repeat(3, auto);
    gap: var(--space-sm) var(--space-md);
    justify-content: center;
    font-family: var(--font-sub);
    font-style: italic;
    font-weight: 600;
  }
  .footer-links a:hover,
  .footer-contact a:hover {
    text-decoration: underline;
  }

  .footer-connect-title {
    font-family: var(--font-sub);
    font-weight: 600;
    margin-bottom: var(--space-sm);
  }

  .footer-contact {
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
  }
  .footer-contact a {
    display: inline-flex;
    align-items: center;
    gap: var(--space-xs);
  }

  .footer-copy {
    text-align: center;
    font-size: 0.9rem;
    padding-block: var(--space-md);
  }

  /* Tablet and mobile: single column */
  @media (max-width: 800px) {
    .footer-grid {
      grid-template-columns: 1fr;
      gap: var(--space-md);
    }
    .footer-links {
      grid-template-columns: repeat(2, auto);
      justify-content: start;
    }
  }

.footer { padding-top: 0; }                    
.footer-grid { align-items: center; }          
.footer-logo img { height: clamp(80px, 8.8vw, 128px); }
.footer-slogan { font-size: clamp(1.4rem, 2.1vw, 2rem); max-width: 240px; } /* wraps to 3 lines like Figma */
.footer-links { font-size: clamp(1rem, 1.4vw, 1.3rem); }
.footer-connect-title { font-size: clamp(1rem, 1.3vw, 1.25rem); max-width: 320px; }
.footer-contact { font-size: clamp(1rem, 1.3vw, 1.25rem); }
`;

function Footer() {
  return (
    <footer className="footer">
      {/* Loads this component's CSS once */}
      <style href="fluidly-footer" precedence="default">
        {css}
      </style>

      <div className="container footer-grid">
        <div>
          <Link to="/" className="footer-logo">
            <img src={logo} alt="Fluidly" />
          </Link>
          <p className="footer-slogan">Connecting life, one drop at a time</p>
        </div>

        <nav className="footer-links" aria-label="Footer">
          <Link to="/">Home</Link>
          <Link to="/account">Account</Link>
          <Link to="/request">Request</Link>
          <Link to="/about">About us</Link>
          <Link to="/donate">Donate</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <div>
          <p className="footer-connect-title">
            Connect with us through our official social platforms
          </p>
          <div className="footer-contact">
            <a href="mailto:fluidly@gmail.com">
              <SiGmail size={22} /> fluidly@gmail.com
            </a>
            {/* Replace "#" with the real Facebook page link */}
            <a href="#">
              <FaFacebook size={22} /> Fluidly
            </a>
          </div>
        </div>
      </div>

      {/* Year updates automatically */}
      <p className="footer-copy">
        © {new Date().getFullYear()} Fluidly. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;