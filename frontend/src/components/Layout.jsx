// Shared wrapper for authentication and profile pages.
// App.jsx already renders the navigation and footer.
import '../styles/auth.css';

export default function Layout({ children }) {
    return (
        <section className="fluidly-auth">
            <div className="page">
                {children}
            </div>
        </section>
    );
}
