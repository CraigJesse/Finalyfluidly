import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import IconField from "../components/IconField.jsx";
import GoogleIcon from "../components/icons/GoogleIcon.jsx";
import LockIcon from "../components/icons/LockIcon.jsx";
import MailIcon from "../components/icons/MailIcon.jsx";
import UserIcon from "../components/icons/UserIcon.jsx";
import { STORAGE_KEYS, generateUserId, saveJSON } from "../lib/storage.js";
import usePageTitle from "../lib/usePageTitle.js";
import { useData } from "../data/DataContext.jsx";

const PASSWORD_RULES = [
  { id: "length", label: "Must be 8 to 16 characters long", check: (v) => v.length >= 8 && v.length <= 16 },
  { id: "special", label: "At least 1 special character", check: (v) => /[^A-Za-z0-9]/.test(v) },
  { id: "digit", label: "At least 1 digit/number", check: (v) => /\d/.test(v) },
];

export default function SignupPage() {
  usePageTitle("Sign Up | Fluidly");
  const navigate = useNavigate();
  const { donors } = useData();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!PASSWORD_RULES.every((rule) => rule.check(password))) {
      setMessage("Your password does not meet all requirements.");
      return;
    }
    if (password !== confirm) {
      setMessage("Passwords do not match.");
      return;
    }

    // If an admin already registered a donor with this email, link the new
    // account to that record so the donor can see their donation history.
    const cleanEmail = email.trim();
    const match = donors.find((d) => d.email && d.email.toLowerCase() === cleanEmail.toLowerCase());

    saveJSON(STORAGE_KEYS.user, {
      fullName: fullName.trim(),
      email: cleanEmail,
      userId: match ? match.id : generateUserId(),
      donorId: match ? match.id : null,
    });
    navigate("/profile-setup");
  }

  return (
    <Layout activeNav="home">
      <h1 className="page-title">Be a part of our growing<br />community</h1>
      <p className="page-subtitle">
        Create an Account, set up your profile, donate and request for blood without any hassle.
      </p>
      <p className="page-note">
        Already have an account? <Link className="link-bold" to="/login">Login.</Link>
      </p>

      <form className="card" onSubmit={handleSubmit} noValidate>
        <IconField
          icon={<UserIcon />} id="full-name" label="Full Name" placeholder="Juan Dela Cruz"
          value={fullName} onChange={(e) => setFullName(e.target.value)}
        />
        <IconField
          icon={<MailIcon />} id="email" label="Gmail" type="email" placeholder="juandelacruz01@gmail.com"
          value={email} onChange={(e) => setEmail(e.target.value)}
        />
        <IconField
          icon={<LockIcon />} id="password" label="Password" password placeholder="••••••••••••••••"
          value={password} onChange={(e) => setPassword(e.target.value)}
        />

        <div className="rules">
          {PASSWORD_RULES.map((rule) => (
            <span key={rule.id} className={"rule" + (rule.check(password) ? " met" : "")}>
              {rule.label}
            </span>
          ))}
        </div>

        <IconField
          icon={<LockIcon />} id="confirm-password" label="Confirm Password" password placeholder="••••••••••••••••"
          value={confirm} onChange={(e) => setConfirm(e.target.value)}
        />

        <p className="form-message" role="alert">{message}</p>

        <div className="form-actions">
          <button className="btn btn-outline" type="button">Sign In using Phone Number</button>
          <button className="btn btn-primary" type="submit">Create Account</button>
        </div>
      </form>

      <p className="divider-text">Or</p>

      <button className="btn-google" type="button">
        <GoogleIcon />
        Use google account for registration
      </button>
    </Layout>
  );
}
