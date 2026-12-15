import Header from "./Header.jsx";
import Footer from "./Footer.jsx";

/**
 * Page shell: header + <main> + footer.
 * signedIn  – shows the avatar instead of the "Sign in" button
 * activeNav – which nav item is highlighted
 */
export default function Layout({ children, signedIn = false, activeNav = "home" }) {
  return (
    <>
      <Header signedIn={signedIn} activeNav={activeNav} />
      <main className="page">{children}</main>
      <Footer />
    </>
  );
}
