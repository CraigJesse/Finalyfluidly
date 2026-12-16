import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import PersonalDetails from "../components/PersonalDetails.jsx";
import HealthDetails from "../components/HealthDetails.jsx";
import ContactDetails from "../components/ContactDetails.jsx";
import ImageIcon from "../components/icons/ImageIcon.jsx";
import { STORAGE_KEYS, loadJSON } from "../lib/storage.js";
import usePageTitle from "../lib/usePageTitle.js";

export default function ProfilePage() {
  usePageTitle("My Profile | Fluidly");
  const navigate = useNavigate();

  const user = loadJSON(STORAGE_KEYS.user);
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
