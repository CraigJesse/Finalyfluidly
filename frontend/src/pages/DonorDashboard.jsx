import { Link } from 'react-router-dom';
import { Droplet, CalendarDays } from 'lucide-react';
import Reveal from '../components/Reveal';

/* ==== DONOR DASHBOARD ==== */

const css = `
  .dd { padding-block: var(--space-lg) clamp(56px, 9vw, 112px); }

  /* Two columns: profile on the left, activity on the right */
  .dd-grid {
    display: grid; grid-template-columns: 5fr 7fr;
    gap: clamp(20px, 2.4vw, 32px); align-items: start;
  }
  .dd-col { display: flex; flex-direction: column; gap: var(--space-md); }

  /* ---------- Profile card ---------- */
  .dd-profile {
    position: relative; color: var(--color-white);
    border-radius: clamp(20px, 2.4vw, 32px);
    padding: var(--space-sm) var(--space-md) var(--space-md);
    background: linear-gradient(160deg, #ff3b3b 0%, #cc0000 45%, #8f0505 100%);
  }
  .dd-pill {
    display: inline-flex; align-items: center; gap: 8px;
    background: var(--color-white); color: var(--color-navy);
    font-family: var(--font-sub); font-size: 0.9rem;
    padding: 6px 16px; border-radius: var(--radius-pill);
  }
  .dd-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--color-navy); }
  .dd-avatar {
    width: clamp(140px, 16vw, 220px); aspect-ratio: 1; border-radius: 50%;
    background: #d9d9d9; border: 10px solid var(--color-white);
    margin: var(--space-md) auto;
  }
  .dd-welcome { font-size: clamp(1.8rem, 3vw, 2.8rem); line-height: 1.15; }
  .dd-meta { display: flex; justify-content: space-between; align-items: flex-end; margin-top: var(--space-sm); }
  .dd-status { display: flex; align-items: center; gap: 8px; font-family: var(--font-sub); font-size: 1.4rem; }
  .dd-status .dd-dot { background: var(--color-white); width: 14px; height: 14px; }
  .dd-id { font-family: var(--font-sub); font-style: italic; font-size: 0.85rem; }
  .dd-type {
    background: var(--color-white); color: var(--color-primary);
    border-radius: 16px; padding: 8px 20px; text-align: center;
    font-family: var(--font-sub); font-size: 0.7rem; color: var(--color-text);
  }
  .dd-type strong { display: block; font-family: var(--font-heading); font-size: 2rem; color: var(--color-primary); }

  /* ---------- Compatibility ---------- */
  .dd-bar {
    background: linear-gradient(180deg, #cc0000, #8f0505); color: var(--color-white);
    text-align: center; border-radius: var(--radius-pill);
    font-family: var(--font-sub); font-weight: 700;
    font-size: clamp(1.2rem, 1.8vw, 1.7rem); padding: 8px var(--space-md);
  }
  .dd-note { font-family: var(--font-sub); font-style: italic; }
  .dd-tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
  .dd-tile {
    aspect-ratio: 1; display: grid; place-items: center;
    background: var(--color-white); color: var(--color-primary);
    font-family: var(--font-heading); font-size: clamp(1.1rem, 1.8vw, 1.6rem);
    border: 1px solid var(--color-primary); border-radius: 16px; box-shadow: var(--shadow-sm);
    transition: transform var(--transition), box-shadow var(--transition);
  }
  .dd-tile:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); }
  .dd-request { transition: transform var(--transition), box-shadow var(--transition); }
  .dd-request:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }

  /* ---------- Tier banner ---------- */
  .dd-tier {
    min-height: clamp(160px, 19vw, 270px); color: var(--color-white);
    border-radius: clamp(20px, 2.4vw, 32px); padding: var(--space-md);
    background: linear-gradient(20deg, #ff3b3b 0%, #cc0000 50%, #8f0505 100%);
    font-family: var(--font-sub); font-style: italic; font-weight: 700;
    font-size: clamp(1.4rem, 2.4vw, 2.2rem);
    display: flex; align-items: flex-start; gap: 12px;
  }
  .dd-tier .dd-dot { width: 40px; height: 40px; background: var(--color-white); flex-shrink: 0; }

  /* ---------- History ---------- */
  .dd-box {
    border: 1px solid var(--color-primary); border-radius: 20px;
    box-shadow: var(--shadow-sm); background: var(--color-white);
  }
  .dd-hhead { display: flex; justify-content: space-between; align-items: center; padding: 12px var(--space-md); }
  .dd-hhead h3 { color: var(--color-primary); font-family: var(--font-sub); font-weight: 700; font-size: clamp(1.4rem, 2.2vw, 2rem); }
  .dd-asof { display: flex; align-items: center; gap: 8px; font-style: italic; font-size: 0.85rem; }
  .dd-list { display: flex; flex-direction: column; gap: var(--space-sm); }
  .dd-item {
    display: flex; align-items: center; gap: var(--space-sm); padding: 14px var(--space-md);
    transition: transform var(--transition), box-shadow var(--transition);
  }
  .dd-item:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
  .dd-item .dd-drop { color: var(--color-primary); flex-shrink: 0; }
  .dd-item strong { display: block; font-size: clamp(1rem, 1.4vw, 1.3rem); }
  .dd-item span { font-size: clamp(0.9rem, 1.2vw, 1.15rem); }

  /* ---------- Nearby activities ---------- */
  .dd-near-title { font-size: clamp(1.8rem, 3.4vw, 3.2rem); color: var(--color-navy); line-height: 1.2; }
  .dd-near-title em { font-style: normal; color: var(--color-primary); }
  .dd-near {
    border: 1px solid var(--color-navy); border-radius: 20px; box-shadow: var(--shadow-sm);
    min-height: clamp(180px, 20vw, 280px); padding: var(--space-md);
  }

  /* ---------- Mobile ---------- */
  @media (max-width: 900px) {
    .dd-grid { grid-template-columns: 1fr; }
  }
  @media (max-width: 480px) {
    .dd-tiles { gap: 8px; }
    .dd-tile { border-radius: 12px; }
  }
`;

// ----- Mock data (replace with API later) -----

const donor = { name: 'Juan Dela Cruz', userId: 'AD0112233', bloodType: 'A+', credits: 120, active: true };

// Tier names and credit thresholds are placeholders; confirm with the group
const tiers = [
  { name: 'Bronze', min: 0 },
  { name: 'Silver', min: 100 },
  { name: 'Gold', min: 300 },
];

const history = [
  { date: 'November 01, 2026', pints: 1, place: 'Sample Blood Bank', upcoming: false },
  { date: 'August 01, 2026', pints: 1, place: 'Sample Blood Bank', upcoming: false },
  { date: 'February 01, 2027', pints: 1, place: 'Sample Blood Bank', upcoming: true },
];

// Blood types this donor's type can RECEIVE.
// To show what they can GIVE instead, swap this map's values.
const canReceiveFrom = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'],
};

// Highest tier whose minimum credits the donor has reached
const currentTier = [...tiers].reverse().find((t) => donor.credits >= t.min);

function DonorDashboard() {
  const compatible = canReceiveFrom[donor.bloodType] ?? [];

  return (
    <div className="dd">
      <style href="fluidly-donor-dashboard" precedence="default">{css}</style>

      <div className="container dd-grid">
        {/* LEFT: profile + compatibility */}
        <div className="dd-col">
          <Reveal>
            <div className="dd-profile">
              <span className="dd-pill"><span className="dd-dot" />{currentTier.name} Level</span>
              <div className="dd-avatar" />
              <h1 className="dd-welcome">Welcome, {donor.name}!</h1>
              <div className="dd-meta">
                <div>
                  <div className="dd-status"><span className="dd-dot" />{donor.active ? 'Active Donor' : 'Inactive Donor'}</div>
                  <div className="dd-id">User ID: {donor.userId}</div>
                </div>
                <div className="dd-type">Blood type<strong>{donor.bloodType}</strong></div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="dd-col">
              <div className="dd-bar">Blood Compatibility</div>
              <p className="dd-note">Here are the blood types that are compatible with yours:</p>
              <div className="dd-tiles">
                {compatible.map((t) => <div className="dd-tile" key={t}>{t}</div>)}
              </div>
              <Link to="/request" className="dd-bar dd-request">Request/Find Blood</Link>
            </div>
          </Reveal>
        </div>

        {/* RIGHT: tier, history, nearby activities */}
        <div className="dd-col">
          <Reveal delay={100}>
            <div className="dd-tier"><span className="dd-dot" />{currentTier.name} level Donor</div>
          </Reveal>

          <Reveal delay={150}>
            <div className="dd-col">
              <div className="dd-box dd-hhead">
                <h3>Donor’s History</h3>
                <span className="dd-asof">As of recently <CalendarDays size={26} /></span>
              </div>
              <div className="dd-list">
                {history.map((h) => (
                  <div className="dd-box dd-item" key={h.date}>
                    <Droplet className="dd-drop" size={40} fill="currentColor" />
                    <div>
                      <strong>{h.date}</strong>
                      <span>{h.upcoming ? 'Scheduled to donate' : 'Donated'} {h.pints} Blood Pint at {h.place}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div className="dd-col">
              <h2 className="dd-near-title"><em>Blood</em> donation activities near you</h2>
              <div className="dd-near" />
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

export default DonorDashboard;