import { Link } from "react-router-dom";
import Logo from "./Logo.jsx";
import NavLink from "./NavLink.jsx";
import UserIcon from "./icons/UserIcon.jsx";

const NAV_ITEMS = [
  { key: "home", label: "Home", to: "/" },
  { key: "account", label: "Account", to: "/account" },
  { key: "donate", label: "Donate", to: "/donate" },
  { key: "request", label: "Request", to: "/request" },
  { key: "about", label: "About Us", to: "/about" },
  { key: "contact", label: "Contact us", to: "/contact" },
];

export default function Header({ activeNav, signedIn }) {
  return (
    <header className="site-header">
      <Logo />
      <nav className="main-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.key}
            to={item.to}
            className={item.key === activeNav ? "active" : undefined}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      {signedIn ? (
        <Link className="avatar-icon" to="/profile" aria-label="My profile">
          <UserIcon />
        </Link>
      ) : (
        <Link className="btn btn-primary btn-small" to="/login">Sign in</Link>
      )}
    </header>
  );
}
