import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import IconField from "../components/IconField.jsx";
import GoogleIcon from "../components/icons/GoogleIcon.jsx";
import LockIcon from "../components/icons/LockIcon.jsx";
import UserIcon from "../components/icons/UserIcon.jsx";
import usePageTitle from "../lib/usePageTitle.js";
import { useAuth } from "../auth/AuthContext.jsx";

export default function LoginPage() {
  usePageTitle("Log In | Fluidly");
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!userId.trim() || !password) {
      setMessage("Please enter your User ID and password.");
      return;
    }

    // Admin account: go to the admin portal (or the admin page they tried to open)
    if (login(userId, password)) {
      navigate(location.state?.from || "/admin", { replace: true });
      return;
    }

    // Demo only: there is no real authentication
    navigate("/profile");
  }

  return (
    <Layout activeNav="home">
      <h1 className="page-title page-title--hero">Log in to Fluidly</h1>
      <p className="page-note">
        Don't have an account? <Link className="link-bold" to="/signup">Sign in.</Link>
      </p>

      <form className="card" onSubmit={handleSubmit} noValidate>
        <IconField
          icon={<UserIcon />} id="user-id" label="User ID" placeholder="AD111222333"
          value={userId} onChange={(e) => setUserId(e.target.value)}
        />
        <IconField
          icon={<LockIcon />} id="password" label="Password" password placeholder="••••••••••••••••"
          value={password} onChange={(e) => setPassword(e.target.value)}
        />

        <p className="form-message" role="alert">{message}</p>

        <div className="form-actions">
          <button className="btn btn-primary btn-small" type="submit">Log in</button>
        </div>
        <a className="small-link" href="#">Forgot Password?</a>

        <p className="divider-text">Or</p>

        <button className="btn-google" type="button">
          <GoogleIcon />
          Use google account for registration
        </button>
      </form>
    </Layout>
  );
}