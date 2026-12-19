import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import PersonalDetails from "../components/PersonalDetails.jsx";
import HealthDetails from "../components/HealthDetails.jsx";
import ContactDetails from "../components/ContactDetails.jsx";
import Avatar from "../components/Avatar.jsx";
import usePageTitle from "../lib/usePageTitle.js";
import api, { getApiError } from "../lib/api.js";
import { useAuth } from "../auth/AuthContext.jsx";

export default function ProfilePage() {
  usePageTitle("My Profile | Fluidly");
  const navigate = useNavigate();
  const { user, logout, setUser } = useAuth();

  const [profile, setProfile] = useState({});
  const [donor, setDonor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get("/profile");
        if (!active) return;
        setProfile(data.profile || {});
        setDonor(data.donor || null);
        if (data.user) setUser(data.user);
      } catch (err) {
        if (active) setError(getApiError(err, "Failed to load profile."));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [setUser]);

  const fieldProps = { values: profile, readOnly: true };
  const roleLabel =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "donor"
        ? "Active Donor"
        : "Patient / Requester";

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <Layout>
      <section className="profile-card">
        <Avatar
          name={user?.fullName || user?.userId || "Fluidly Member"}
          src={user?.photo}
          className="profile-photo"
          style={{
            background: "var(--white)",
            color: "var(--red)",
            fontSize: "2.4rem",
            border: "4px solid rgba(255, 255, 255, 0.85)",
          }}
        />
        <h1 className="profile-name">{user?.fullName || "Fluidly Member"}</h1>
        <p className="profile-status">{roleLabel}</p>
        <p className="profile-id">User ID: {user?.userId || "—"}</p>
        <Link className="profile-edit" to="/profile-setup">Edit Profile</Link>
      </section>

      {error && <p className="form-message" role="alert">{error}</p>}
      {loading && <p className="page-subtitle">Loading your profile details...</p>}

      {!loading && (
        <div className="form-section">
          <PersonalDetails {...fieldProps} />
          <HealthDetails {...fieldProps} />
          <ContactDetails {...fieldProps} />
        </div>
      )}

      {donor && (
        <section className="donation-history">
          <h2 className="donation-history-title">My Donations</h2>
          <div className="donation-stats">
            <div><span>Total Donations</span><b>{donor.totalDonations}</b></div>
            <div><span>Available Credits</span><b>{donor.credits}</b></div>
            <div><span>Last Donation</span><b>{donor.lastDonation}</b></div>
          </div>
          {donor.history.length === 0 ? (
            <p className="donation-empty">No donations recorded yet.</p>
          ) : (
            <table className="donation-table">
              <thead>
                <tr>
                  <th>Donation ID</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Units</th>
                </tr>
              </thead>
              <tbody>
                {donor.history.map((h) => (
                  <tr key={h.id}>
                    <td>{h.id}</td>
                    <td>{h.date}</td>
                    <td>{h.location}</td>
                    <td>{h.units}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      <div className="step-actions">
        <button className="btn btn-grey" type="button" onClick={handleLogout}>
          Log Out
        </button>
        <button className="btn btn-primary" type="button" onClick={() => navigate("/")}>
          Go to Dashboard
        </button>
        <button className="btn btn-outline" type="button" onClick={() => navigate("/profile-setup")}>
          Switch Account
        </button>
      </div>
    </Layout>
  );
}
