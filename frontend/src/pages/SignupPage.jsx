import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import IconField from "../components/IconField.jsx";
import GoogleIcon from "../components/icons/GoogleIcon.jsx";
import LockIcon from "../components/icons/LockIcon.jsx";
import MailIcon from "../components/icons/MailIcon.jsx";
import UserIcon from "../components/icons/UserIcon.jsx";
import usePageTitle from "../lib/usePageTitle.js";
import { getApiError } from "../lib/api.js";
import {
  NAME_REGEX,
  PASSWORD_RULES,
  digitsOnly,
  isValidEmail,
  isValidPhone,
} from "../lib/validators.js";
import { useAuth } from "../auth/AuthContext.jsx";

export default function SignupPage() {
  usePageTitle("Sign Up | Fluidly");
  const navigate = useNavigate();
  const { register } = useAuth();

  const [mode, setMode] = useState("email"); // 'email' | 'phone'
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (!fullName.trim() || !NAME_REGEX.test(fullName.trim())) {
      setMessage("Please enter a valid full name (letters and spaces only, min 2 characters).");
      return;
    }

    if (mode === "email") {
      if (!email.trim() || !isValidEmail(email)) {
        setMessage("Please enter a valid email address (e.g., juandelacruz01@gmail.com).");
        return;
      }
    } else if (!phone.trim() || !isValidPhone(phone)) {
      setMessage("Please enter a valid phone number using digits only (e.g., 09171234567).");
      return;
    }

    if (!PASSWORD_RULES.every((rule) => rule.check(password))) {
      setMessage("Your password does not meet all requirements.");
      return;
    }
    if (password !== confirm) {
      setMessage("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        mode,
        fullName: fullName.trim(),
        email: mode === "email" ? email.trim() : "",
        phone: mode === "phone" ? phone.trim() : "",
        password,
        confirmPassword: confirm,
      });
      navigate("/profile-setup", { replace: true });
    } catch (err) {
      setMessage(getApiError(err, "Could not create your account. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  function toggleMode() {
    setMode((prev) => (prev === "email" ? "phone" : "email"));
    setMessage("");
  }

  return (
    <Layout>
      <h1 className="page-title">Be a part of our growing<br />community</h1>
      <p className="page-subtitle">
        Create an Account, set up your profile, donate and request for blood without any hassle.
      </p>
      <p className="page-note">
        Already have an account? <Link className="link-bold" to="/login">Login.</Link>
      </p>

      <form className="card" onSubmit={handleSubmit} noValidate>
        <IconField
          icon={<UserIcon />}
          id="full-name"
          label="Full Name"
          placeholder="Juan Dela Cruz"
          value={fullName}
          autoComplete="name"
          onChange={(e) => setFullName(e.target.value)}
        />

        {mode === "email" ? (
          <IconField
            icon={<MailIcon />}
            id="email"
            label="Email"
            type="email"
            placeholder="juandelacruz01@gmail.com"
            value={email}
            autoComplete="email"
            onChange={(e) => setEmail(e.target.value)}
          />
        ) : (
          <IconField
            icon={<UserIcon />}
            id="phone"
            label="Phone"
            type="tel"
            inputMode="numeric"
            placeholder="09171234567"
            value={phone}
            autoComplete="tel"
            onChange={(e) => setPhone(digitsOnly(e.target.value, 13))}
          />
        )}

        <IconField
          icon={<LockIcon />}
          id="password"
          label="Password"
          password
          placeholder="••••••••••••••••"
          value={password}
          autoComplete="new-password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="rules">
          {PASSWORD_RULES.map((rule) => (
            <span key={rule.id} className={"rule" + (rule.check(password) ? " met" : "")}>
              {rule.label}
            </span>
          ))}
        </div>

        <IconField
          icon={<LockIcon />}
          id="confirm-password"
          label="Confirm Password"
          password
          placeholder="••••••••••••••••"
          value={confirm}
          autoComplete="new-password"
          onChange={(e) => setConfirm(e.target.value)}
        />

        <p className="form-message" role="alert">{message}</p>

        <div className="form-actions">
          <button className="btn btn-outline" type="button" onClick={toggleMode}>
            {mode === "email" ? "Sign Up using Phone Number" : "Sign Up using Email"}
          </button>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Account"}
          </button>
        </div>
      </form>

      <p className="divider-text">Or</p>

      <button
        className="btn-google"
        type="button"
        onClick={() =>
          setMessage("Google Sign-In requires Google OAuth credentials. Please sign up using email or phone number.")
        }
      >
        <GoogleIcon />
        Use google account for registration
      </button>
    </Layout>
  );
}
