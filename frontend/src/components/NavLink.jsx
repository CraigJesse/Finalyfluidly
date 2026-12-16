import { Link } from "react-router-dom";

/** Placeholder links ("#") stay plain anchors; real ones use the router. */
export default function NavLink({ to, className, children }) {
  return to.startsWith("/") ? (
    <Link className={className} to={to}>{children}</Link>
  ) : (
    <a className={className} href={to}>{children}</a>
  );
}
