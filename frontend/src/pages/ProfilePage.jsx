import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import PersonalDetails from "../components/PersonalDetails.jsx";
import HealthDetails from "../components/HealthDetails.jsx";
import ContactDetails from "../components/ContactDetails.jsx";
import ImageIcon from "../components/icons/ImageIcon.jsx";
import { STORAGE_KEYS, loadJSON } from "../lib/storage.js";
import usePageTitle from "../lib/usePageTitle.js";
import { useData } from "../data/DataContext.jsx";

export default function ProfilePage() {
  usePageTitle("My Profile | Fluidly");
  const navigate = useNavigate();

  const { donors } = useData();
  const user = loadJSON(STORAGE_KEYS.user) || {};
  // The donor record an admin created for this email (if any)
  const donor = donors.find((d) => d.id === user.donorId);
  const profile = loadJSON(STORAGE_KEYS.profile);
  const fieldProps = { values: profile, readOnly: true };

  return (
    <Layout signedIn activeNav="account">
      {/* Profile summary card */}
      <section className="profile-card">
        <div className="profile-photo">
          <ImageIcon />
        </div>
        <h1 className="profile-name">{user.fullName || "Juan Dela Cruz"}</h1>
        <p className="profile-status">Active Donor</p>
        <p className="profile-id">User ID: {user.userId || "AD0012233"}</p>
        <Link className="profile-edit" to="/profile-setup">Edit Profile</Link>
      </section>

      {/* Read-only details from saved data */}
      <div className="form-section">
        <PersonalDetails {...fieldProps} />
        <HealthDetails {...fieldProps} />
        <ContactDetails {...fieldProps} />
      </div>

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
        <button className="btn btn-grey" type="button" onClick={() => navigate("/login")}>
          Log Out
        </button>
        <button className="btn btn-primary" type="button" onClick={() => navigate("/profile-setup")}>
          Switch Account
        </button>
      </div>
    </Layout>
  );
}
