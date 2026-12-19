import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Droplet, CalendarDays, X, MapPin } from 'lucide-react';
import Reveal from '../components/Reveal';
import Avatar from '../components/Avatar';
import api, { getApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';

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
    background: var(--color-white); color: var(--color-primary);
    font-size: clamp(3rem, 5vw, 4.8rem);
    border: 10px solid rgba(255, 255, 255, 0.35);
    margin: var(--space-md) auto;
  }
  .dd-welcome { font-size: clamp(1.8rem, 3vw, 2.8rem); line-height: 1.15; }
  .dd-meta {
    display: flex; flex-wrap: wrap; justify-content: space-between;
    align-items: flex-start; gap: 12px; margin-top: 12px;
  }
  .dd-status {
    display: flex; align-items: center; gap: 10px;
    font-family: var(--font-sub); font-size: clamp(1.2rem, 1.9vw, 1.7rem);
  }
  .dd-status .dd-dot { width: 22px; height: 22px; background: var(--color-white); }
  .dd-id {
    margin-left: 32px; /* lines up under "Active Donor", past the dot */
    font-family: var(--font-sub); font-style: italic; font-size: 1rem;
  }
  .dd-type {
    width: 130px; padding: 8px 0; text-align: center;
    background: var(--color-white); color: var(--color-text); border-radius: 20px;
    font-family: var(--font-sub); font-size: 0.75rem;
  }
  .dd-type strong {
    display: block; font-family: var(--font-heading); font-weight: 400;
    font-size: clamp(2.2rem, 3vw, 3rem); line-height: 1.1; color: var(--color-primary);
  }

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
    aspect-ratio: 1; display: grid; place-items: center; cursor: pointer;
    background: var(--color-white); color: var(--color-primary);
    font-family: var(--font-heading); font-size: clamp(1.1rem, 1.8vw, 1.6rem);
    border: 1px solid var(--color-primary); border-radius: 16px; box-shadow: var(--shadow-sm);
    transition: transform var(--transition), box-shadow var(--transition),
      background var(--transition), color var(--transition);
  }
  .dd-tile:hover {
    transform: translateY(-6px) scale(1.04); box-shadow: var(--shadow-md);
    background: var(--color-primary); color: var(--color-white);
  }
  .dd-request { transition: transform var(--transition), box-shadow var(--transition); }
  .dd-request:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }

  /* ---------- Tier banner ---------- */
  .dd-tier {
    display: flex; flex-direction: column; gap: 10px;
    min-height: clamp(180px, 19vw, 270px); color: var(--color-white);
    border-radius: clamp(20px, 2.4vw, 32px); padding: var(--space-md);
    background: linear-gradient(20deg, #ff3b3b 0%, #cc0000 50%, #8f0505 100%);
  }

  /* ---------- History ---------- */
  .dd-box {
    border: 1px solid var(--color-primary); border-radius: 20px;
    box-shadow: var(--shadow-sm); background: var(--color-white);
  }
  .dd-hhead { display: flex; justify-content: space-between; align-items: center; padding: 12px var(--space-md); }
  .dd-hhead h3 { color: var(--color-primary); font-family: var(--font-sub); font-weight: 700; font-size: clamp(1.4rem, 2.2vw, 2rem); }
  .dd-asof { display: flex; align-items: center; gap: 8px; }
  .dd-icon-btn {
    background: none; color: var(--color-text); display: grid; place-items: center;
    transition: transform var(--transition), color var(--transition);
  }
  .dd-icon-btn:hover { color: var(--color-primary); transform: translateY(-2px); }
  .dd-datewrap { position: relative; display: grid; }
  .dd-date-input { position: absolute; inset: 0; width: 100%; opacity: 0; pointer-events: none; }
  .dd-empty { padding: var(--space-md); text-align: center; font-style: italic; }
  .dd-list { display: flex; flex-direction: column; gap: var(--space-md); }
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
    display: flex; flex-direction: column; gap: var(--space-sm);
    border: 1px solid var(--color-navy); border-radius: 20px; box-shadow: var(--shadow-sm);
    min-height: clamp(180px, 20vw, 280px); padding: var(--space-sm);
  }

/*---------- Tier banner contents ---------- */
  .dd-tier-top {
    display: flex; align-items: center; gap: 12px;
    font-family: var(--font-sub); font-style: italic; font-weight: 700;
    font-size: clamp(1.4rem, 2.4vw, 2.2rem);
  }
  .dd-tier-top .dd-dot { width: 40px; height: 40px; background: var(--color-white); flex-shrink: 0; }
  .dd-credits { margin-top: auto; font-family: var(--font-sub); }
  .dd-credits strong { font-family: var(--font-heading); font-weight: 400; font-size: clamp(2rem, 3.6vw, 3.4rem); }
  .dd-progress { height: 10px; border-radius: var(--radius-pill); background: rgba(255, 255, 255, 0.28); overflow: hidden; }
  .dd-progress span { display: block; height: 100%; background: var(--color-white); border-radius: var(--radius-pill); }
  .dd-tier-note { font-family: var(--font-sub); font-size: 0.9rem; }
  .dd-perks { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; }
  .dd-perks li {
    background: rgba(255, 255, 255, 0.18); border-radius: var(--radius-pill);
    padding: 4px 14px; font-family: var(--font-sub); font-size: 0.8rem;
  }

  /* "As of" button (text + calendar icon) */
  .dd-asof-btn {
    display: flex; align-items: center; gap: 8px; background: none; color: var(--color-text);
    font: inherit; font-style: italic; font-size: 0.85rem;
    transition: color var(--transition), transform var(--transition);
  }
  .dd-asof-btn:hover { color: var(--color-primary); transform: translateY(-2px); }

  /* History groups and dividers */
  .dd-group { display: flex; flex-direction: column; gap: var(--space-sm); }
  .dd-divider {
    display: flex; align-items: center; gap: 12px;
    font-family: var(--font-sub); font-weight: 700; font-size: 0.95rem;
    letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-navy);
  }
  .dd-divider::after { content: ''; flex: 1; height: 1px; background: var(--color-primary); opacity: 0.35; }

  /* Nearby drives */
  .dd-drive {
    display: flex; align-items: center; gap: var(--space-md);
    padding: 12px var(--space-sm); border: 1px solid rgba(6, 6, 92, 0.15); border-radius: 14px;
    transition: transform var(--transition), box-shadow var(--transition);
  }
  .dd-drive:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
  .dd-date {
    flex-shrink: 0; width: 64px; padding: 6px 0; text-align: center;
    background: var(--color-navy); color: var(--color-white); border-radius: 12px;
    font-family: var(--font-sub); font-size: 0.75rem; text-transform: uppercase;
  }
  .dd-date strong { display: block; font-family: var(--font-heading); font-weight: 400; font-size: 1.6rem; line-height: 1.1; }
  .dd-drive-info strong { display: block; color: var(--color-navy); font-size: clamp(1rem, 1.4vw, 1.2rem); }
  .dd-drive-info span { display: flex; align-items: center; gap: 6px; font-size: 0.9rem; }
  .dd-slots { margin-left: auto; flex-shrink: 0; font-family: var(--font-sub); font-weight: 700; font-size: 0.8rem; color: var(--color-primary); }

  /* ---------- Mobile ---------- */
  @media (max-width: 900px) {
    .dd-grid { grid-template-columns: 1fr; }
  }
  @media (max-width: 480px) {
    .dd-tiles { gap: 8px; }
    .dd-tile { border-radius: 12px; }
    .dd-drive { flex-wrap: wrap; }
  }
`;

const tiers = [
  { name: 'Bronze', min: 0, perks: ['Donor badge', 'Donation reminders'] },
  { name: 'Silver', min: 100, perks: ['Priority scheduling', 'Request discounts'] },
  { name: 'Gold', min: 300, perks: ['Priority blood requests', 'Event invitations'] },
  { name: 'Platinum', min: 600, perks: ['All Gold perks', 'Partner rewards'] },
];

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

// ----- Helpers -----

const RECENT_DAYS = 90; // completed donations within this many days count as "Recent"
const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const daysBetween = (a, b) => (new Date(a) - new Date(b)) / 86400000;

// "2026-11-01" -> "November 01, 2026"
const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' });

// "2026-12-20" -> { month: 'Dec', day: 20 }
const dateParts = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  return { month: d.toLocaleDateString('en-US', { month: 'short' }), day: d.getDate() };
};

function DonorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [asOf, setAsOf] = useState(''); // '' = as of today
  const dateRef = useRef(null);

  useEffect(() => {
    let active = true;
    api.get('/donor/dashboard')
      .then(({ data }) => {
        if (active) setDashboard(data);
      })
      .catch((err) => {
        if (active) setLoadError(getApiError(err, 'Could not load your donor dashboard.'));
      });
    return () => {
      active = false;
    };
  }, []);

  const donor = dashboard?.donor || {
    name: user?.fullName || 'Donor',
    userId: user?.donorId || user?.userId || '—',
    email: user?.email || '',
    bloodType: user?.bloodType || 'O+',
    credits: user?.credits || 0,
    active: true,
  };
  const history = dashboard?.history || [];
  const drives = dashboard?.drives || [];
  const compatible = dashboard?.compatible || canReceiveFrom[donor.bloodType] || [];

  // Tier and progress toward the next one
  const currentTier = [...tiers].reverse().find((t) => donor.credits >= t.min);
  const nextTier = tiers.find((t) => t.min > donor.credits);
  const progress = nextTier
    ? ((donor.credits - currentTier.min) / (nextTier.min - currentTier.min)) * 100
    : 100;

  // History groups, measured from the chosen date (or today)
 const reference = asOf || today;
  const happened = (h) => h.status === 'completed' || (asOf && h.date <= asOf);
  const completed = history
    .filter((h) => happened(h) && (!asOf || h.date <= asOf))
    .sort((a, b) => b.date.localeCompare(a.date));
  const groups = [
    { label: 'Recent', items: completed.filter((h) => daysBetween(reference, h.date) <= RECENT_DAYS) },
    { label: 'Past', items: completed.filter((h) => daysBetween(reference, h.date) > RECENT_DAYS) },
    {
      label: 'Upcoming',
      items: history.filter((h) => !happened(h)).sort((a, b) => a.date.localeCompare(b.date)),
    },
  ].filter((g) => g.items.length > 0); // hide empty groups

  return (
    <div className="dd">
      <style href="fluidly-donor-dashboard" precedence="default">{css}</style>

      <div className="container dd-grid">
        {loadError && (
          <div className="dd-box dd-empty" style={{ gridColumn: '1 / -1', color: 'var(--color-primary)' }}>
            {loadError}
          </div>
        )}
        {/* LEFT: profile + compatibility */}
        <div className="dd-col">
          <Reveal>
            <div className="dd-profile">
              <span className="dd-pill"><span className="dd-dot" />{currentTier.name} Level</span>
              <Avatar name={donor.name} src={donor.photo} className="dd-avatar" />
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
                {compatible.map((t) => (
                  <button
                    type="button"
                    className="dd-tile"
                    key={t}
                    onClick={() => navigate(`/request?bloodType=${encodeURIComponent(t)}`)}
                    title={`Request compatible blood type ${t}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <Link to="/request" className="dd-bar dd-request">Request/Find Blood</Link>
            </div>
          </Reveal>
        </div>

        {/* RIGHT: tier, history, nearby activities */}
        <div className="dd-col">
          <Reveal delay={100}>
            <div className="dd-tier">
              <div className="dd-tier-top">
                <span className="dd-dot" />{currentTier.name} level Donor
              </div>
              <div className="dd-credits"><strong>{donor.credits}</strong> credits</div>
              <div className="dd-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100}
                aria-valuenow={Math.round(progress)}>
                <span style={{ width: `${progress}%` }} />
              </div>
              <p className="dd-tier-note">
                {nextTier
                  ? `${nextTier.min - donor.credits} more credits to reach ${nextTier.name}`
                  : 'You have reached the highest tier'}
              </p>
              <ul className="dd-perks">
                {currentTier.perks.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="dd-col">
              <div className="dd-box dd-hhead">
                <h3>Donor’s History</h3>
                <span className="dd-asof">
                  {/* Text and icon are one button; the hidden date input anchors the picker */}
                  <span className="dd-datewrap">
                    <button className="dd-asof-btn" onClick={() => dateRef.current?.showPicker?.()}
                      aria-label="Pick a date">
                      As of {asOf ? formatDate(asOf) : 'recently'} <CalendarDays size={26} />
                    </button>
                    <input ref={dateRef} className="dd-date-input" type="date" value={asOf}
                      onChange={(e) => setAsOf(e.target.value)} tabIndex={-1} aria-hidden="true" />
                  </span>
                  {asOf && (
                    <button className="dd-icon-btn" onClick={() => setAsOf('')} aria-label="Clear date">
                      <X size={18} />
                    </button>
                  )}
                </span>
              </div>

              <div className="dd-list">
                {groups.length === 0 && (
                  <div className="dd-box dd-empty">No donations on or before this date.</div>
                )}
                {groups.map((g) => (
                  <div className="dd-group" key={g.label}>
                    <div className="dd-divider">{g.label}</div>
                    {g.items.map((h) => (
                      <div className="dd-box dd-item" key={h.id}>
                        <Droplet className="dd-drop" size={40} fill="currentColor" />
                        <div>
                          <strong>{formatDate(h.date)}</strong>
                          <span>
                            {happened(h) ? 'Donated' : 'Scheduled to donate'} {h.pints} Blood Pint
                            {h.pints > 1 ? 's' : ''} at {h.place}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div className="dd-col">
              <h2 className="dd-near-title"><em>Blood</em> donation activities near you</h2>
              <div className="dd-near">
                {drives.length === 0 && <p className="dd-empty">No donation activities near you yet.</p>}
                {drives.map((d) => {
                  const { month, day } = dateParts(d.date);
                  return (
                    <div className="dd-drive" key={d.id}>
                      <div className="dd-date">{month}<strong>{day}</strong></div>
                      <div className="dd-drive-info">
                        <strong>{d.title}</strong>
                        <span><MapPin size={14} /> {d.place}</span>
                        <span>{d.time}</span>
                      </div>
                      <div className="dd-slots">{d.slots} slots left</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

export default DonorDashboard;