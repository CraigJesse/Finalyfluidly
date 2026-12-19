import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import IconField from "../components/IconField.jsx";
import GoogleIcon from "../components/icons/GoogleIcon.jsx";
import LockIcon from "../components/icons/LockIcon.jsx";
import UserIcon from "../components/icons/UserIcon.jsx";
import usePageTitle from "../lib/usePageTitle.js";
import api, { getApiError } from "../lib/api.js";
import { PASSWORD_RULES, validateIdentifier } from "../lib/validators.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { getHomePathForRole } from "../auth/paths.js";

export default function LoginPage() {
  usePageTitle("Log In | Fluidly");
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Forgot password modal state
  const [resetOpen, setResetOpen] = useState(false);
  const [resetStep, setResetStep] = useState("request"); // 'request' | 'confirm'
  const [resetIdentifier, setResetIdentifier] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  const [resetError, setResetError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const idErr = validateIdentifier(userId);
    if (idErr) {
      setMessage(idErr);
      return;
    }
    if (!password) {
      setMessage("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const signedIn = await login(userId.trim(), password);
      const from = location.state?.from;

      if (signedIn.role === "admin") {
        navigate(from && from.startsWith("/admin") ? from : "/admin", { replace: true });
        return;
      }

      if (!signedIn.profileCompleted && !from) {
        navigate("/profile-setup", { replace: true });
        return;
      }

      const safeFrom = from && !from.startsWith("/admin") ? from : getHomePathForRole(signedIn.role);
      navigate(safeFrom, { replace: true });
    } catch (err) {
      setMessage(getApiError(err, "Unable to sign in. Please check your credentials."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleForgotRequest(e) {
    e.preventDefault();
    setResetError("");
    setResetNotice("");
    const idErr = validateIdentifier(resetIdentifier);
    if (idErr) {
      setResetError(idErr);
      return;
    }
    try {
      const { data } = await api.post("/auth/forgot-password", { identifier: resetIdentifier.trim() });
      const codeNote = data.devResetCode ? ` (Dev reset code: ${data.devResetCode})` : "";
      setResetNotice(`${data.message}${codeNote}`);
      setResetStep("confirm");
    } catch (err) {
      setResetError(getApiError(err));
    }
  }

  async function handleForgotConfirm(e) {
    e.preventDefault();
    setResetError("");
    setResetNotice("");
    if (!resetCode.trim()) {
      setResetError("Please enter the reset code.");
      return;
    }
    if (!PASSWORD_RULES.every((r) => r.check(newPassword))) {
      setResetError("New password must be 8–16 characters with at least 1 digit and 1 special character.");
      return;
    }
    try {
      const { data } = await api.post("/auth/reset-password", {
        identifier: resetIdentifier.trim(),
        resetCode: resetCode.trim(),
        newPassword,
      });
      setResetOpen(false);
      setResetStep("request");
      setResetCode("");
      setNewPassword("");
      setMessage(data.message);
    } catch (err) {
      setResetError(getApiError(err));
    }
  }

  return (
    <Layout>
      <h1 className="page-title page-title--hero">Log in to Fluidly</h1>
      <p className="page-note">
        Don&apos;t have an account? <Link className="link-bold" to="/signup">Sign up.</Link>
      </p>

      <form className="card" onSubmit={handleSubmit} noValidate>
        <IconField
          icon={<UserIcon />}
          id="user-id"
          label="ID / Email / Phone"
          placeholder="AD111222333, email, or 09..."
          value={userId}
          autoComplete="username"
          onChange={(e) => setUserId(e.target.value)}
        />
        <IconField
          icon={<LockIcon />}
          id="password"
          label="Password"
          password
          placeholder="••••••••••••••••"
          value={password}
          autoComplete="current-password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <p className="form-message" role="alert">{message}</p>

        <div className="form-actions">
          <button className="btn btn-primary btn-small" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Log in"}
          </button>
        </div>

        <button
          className="small-link"
          type="button"
          style={{ background: "none", marginInline: "auto", cursor: "pointer" }}
          onClick={() => {
            setResetOpen(true);
            setResetIdentifier(userId);
            setResetError("");
            setResetNotice("");
          }}
        >
          Forgot Password?
        </button>

        <p className="divider-text">Or</p>

        <button
          className="btn-google"
          type="button"
          onClick={() =>
            setMessage("Google Sign-In requires Google OAuth credentials. Please log in with your User ID, email, or phone number.")
          }
        >
          <GoogleIcon />
          Use google account for login
        </button>
      </form>

      {resetOpen && (
        <div className="auth-modal-backdrop" onClick={() => setResetOpen(false)}>
          <div className="card auth-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2 className="section-title" style={{ textAlign: "center", marginBottom: 8 }}>
              Reset Password
            </h2>
            {resetStep === "request" ? (
              <form onSubmit={handleForgotRequest} noValidate>
                <p className="section-hint" style={{ textAlign: "center" }}>
                  Enter your User ID, email, or phone number to generate a reset code.
                </p>
                <IconField
                  icon={<UserIcon />}
                  id="reset-identifier"
                  label="Account"
                  placeholder="ID, email, or 09..."
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                />
                {resetError && <p className="form-message" role="alert">{resetError}</p>}
                <div className="form-actions">
                  <button className="btn btn-grey" type="button" onClick={() => setResetOpen(false)}>
                    Cancel
                  </button>
                  <button className="btn btn-primary" type="submit">
                    Send Code
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleForgotConfirm} noValidate>
                {resetNotice && <p className="form-notice">{resetNotice}</p>}
                <IconField
                  icon={<UserIcon />}
                  id="reset-code"
                  label="Reset Code"
                  placeholder="8-character code"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.toUpperCase())}
                />
                <IconField
                  icon={<LockIcon />}
                  id="new-password"
                  label="New Password"
                  password
                  placeholder="8–16 chars, 1 digit, 1 symbol"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                {resetError && <p className="form-message" role="alert">{resetError}</p>}
                <div className="form-actions">
                  <button className="btn btn-grey" type="button" onClick={() => setResetStep("request")}>
                    Back
                  </button>
                  <button className="btn btn-primary" type="submit">
                    Reset Password
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
