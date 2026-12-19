import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Droplet, ArrowDownLeft, CalendarDays, X, MapPin, Search } from 'lucide-react';
import Reveal from '../components/Reveal';
import Avatar from '../components/Avatar';
import api, { getApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';

/* ==== REQUESTER / PATIENT DASHBOARD ==== */

const css = `
  .rd { padding-block: var(--space-lg) clamp(56px, 9vw, 112px); }
  .rd-grid {
    display: grid; grid-template-columns: 5fr 8fr;
    gap: clamp(20px, 2.4vw, 32px); align-items: start;
  }
  .rd-col { display: flex; flex-direction: column; gap: var(--space-md); }
  .rd-dot { width: 14px; height: 14px; border-radius: 50%; background: var(--color-white); flex-shrink: 0; }

  /* ---------- Profile card ---------- */
  .rd-profile {
    color: var(--color-white); border-radius: clamp(20px, 2.4vw, 32px);
    padding: clamp(32px, 3.4vw, 40px) clamp(20px, 2.6vw, 36px) clamp(24px, 3vw, 40px);
    background: linear-gradient(200deg, #3333ff 0%, #0f0fd4 45%, #06065c 100%);
  }
  .rd-avatar {
    width: min(56%, 272px); aspect-ratio: 1; border-radius: 50%; overflow: hidden;
    background: var(--color-white); color: var(--color-navy);
    font-size: clamp(3rem, 5vw, 4.8rem);
    border: clamp(8px, 1vw, 14px) solid rgba(255, 255, 255, 0.35);
    margin: 0 auto var(--space-sm);
  }
  .rd-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .rd-welcome { font-size: clamp(1.8rem, 3.4vw, 3rem); line-height: 1.15; text-wrap: balance; }
  .rd-meta {
    display: flex; flex-wrap: wrap; justify-content: space-between;
    align-items: flex-start; gap: 12px; margin-top: 12px;
  }
  .rd-status {
    display: flex; align-items: center; gap: 10px;
    font-family: var(--font-sub); font-size: clamp(1.2rem, 1.9vw, 1.7rem);
  }
  .rd-status .rd-dot { width: 22px; height: 22px; }
  .rd-id { margin-left: 32px; font-family: var(--font-sub); font-style: italic; font-size: 1rem; }
  .rd-type {
    width: 130px; padding: 8px 0; text-align: center;
    background: var(--color-white); color: var(--color-text); border-radius: 20px;
    font-family: var(--font-sub); font-size: 0.75rem;
  }
  .rd-type strong {
    display: block; font-family: var(--font-heading); font-weight: 400;
    font-size: clamp(2.2rem, 3vw, 3rem); line-height: 1.1; color: var(--color-primary);
  }

  /* ---------- Buttons / bars, compatibility ---------- */
  .rd-bar {
    display: block; text-align: center; color: var(--color-white);
    background: linear-gradient(180deg, #0f0fd4, #06065c); border-radius: var(--radius-pill);
    font-family: var(--font-sub); font-weight: 700;
    font-size: clamp(1.2rem, 1.8vw, 1.7rem); padding: 8px var(--space-md);
  }
  .rd-btn { transition: transform var(--transition), box-shadow var(--transition); }
  .rd-btn:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
  .rd-note { font-family: var(--font-sub); font-style: italic; }
  .rd-tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
  .rd-tile {
    aspect-ratio: 1; display: grid; place-items: center; cursor: pointer;
    background: var(--color-white); color: var(--color-navy);
    font-family: var(--font-heading); font-size: clamp(1.1rem, 1.8vw, 1.6rem);
    border: 1px solid var(--color-blue); border-radius: 16px; box-shadow: var(--shadow-sm);
    transition: transform var(--transition), box-shadow var(--transition),
      background var(--transition), color var(--transition);
  }
  .rd-tile:hover {
    transform: translateY(-6px) scale(1.04); box-shadow: var(--shadow-md);
    background: var(--color-blue); color: var(--color-white);
  }

  /* ---------- Request tracker ---------- */
  .rd-tracker {
    display: flex; flex-direction: column; gap: 10px; color: var(--color-white);
    border-radius: clamp(20px, 2.4vw, 32px); padding: var(--space-md) clamp(20px, 3vw, 48px);
    background: linear-gradient(20deg, #3333ff 0%, #0f0fd4 50%, #06065c 100%);
  }
  .rd-tracker-title {
    display: flex; align-items: center; gap: 12px;
    font-family: var(--font-sub); font-weight: 700; font-size: clamp(1.6rem, 3vw, 2.8rem);
  }
  .rd-tracker-title .rd-dot { width: 28px; height: 28px; }
  .rd-requested { font-family: var(--font-sub); font-style: italic; font-size: clamp(0.95rem, 1.4vw, 1.3rem); }
  .rd-track {
    position: relative; display: flex; justify-content: space-between; align-items: center;
    max-width: 560px; margin: 6px 0;
  }
  .rd-track::before {
    content: ''; position: absolute; left: 16px; right: 16px; top: 50%; height: 6px;
    transform: translateY(-50%); border-radius: var(--radius-pill); background: #d9d9d9;
  }
  .rd-track-fill {
    position: absolute; left: 16px; top: 50%; height: 6px; transform: translateY(-50%);
    border-radius: var(--radius-pill); background: var(--color-white); transition: width 0.8s ease;
  }
  .rd-step-dot { position: relative; z-index: 1; width: 32px; height: 32px; border-radius: 50%; background: #d9d9d9; }
  .rd-step-dot.done { background: var(--color-white); box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.25); }
  .rd-stamp { font-family: var(--font-sub); font-style: italic; font-size: 0.85rem; }
  .rd-tracker-note { font-family: var(--font-sub); font-size: clamp(0.8rem, 1vw, 0.95rem); max-width: 560px; }

  /* ---------- History ---------- */
  .rd-box {
    border: 1px solid rgba(15, 15, 212, 0.45); border-radius: 20px;
    box-shadow: var(--shadow-sm); background: var(--color-white);
  }
  .rd-hhead { display: flex; justify-content: space-between; align-items: center; padding: 12px var(--space-md); }
  .rd-hhead h3 { color: var(--color-navy); font-family: var(--font-sub); font-weight: 700; font-size: clamp(1.4rem, 2.2vw, 2rem); }
  .rd-asof { display: flex; align-items: center; gap: 8px; }
  .rd-asof-btn {
    display: flex; align-items: center; gap: 8px; background: none; color: var(--color-text);
    font: inherit; font-style: italic; font-size: 0.85rem;
    transition: color var(--transition), transform var(--transition);
  }
  .rd-asof-btn:hover { color: var(--color-blue); transform: translateY(-2px); }
  .rd-icon-btn { background: none; color: var(--color-text); display: grid; place-items: center; transition: color var(--transition); }
  .rd-icon-btn:hover { color: var(--color-blue); }
  .rd-datewrap { position: relative; display: grid; }
  .rd-date-input { position: absolute; inset: 0; width: 100%; opacity: 0; pointer-events: none; }
  .rd-list { display: flex; flex-direction: column; gap: var(--space-md); }
  .rd-group { display: flex; flex-direction: column; gap: var(--space-sm); }
  .rd-divider {
    display: flex; align-items: center; gap: 12px;
    font-family: var(--font-sub); font-weight: 700; font-size: 0.95rem;
    letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-navy);
  }
  .rd-divider::after { content: ''; flex: 1; height: 1px; background: var(--color-navy); opacity: 0.3; }
  .rd-item {
    display: flex; align-items: center; gap: var(--space-sm); padding: 14px var(--space-md);
    transition: transform var(--transition), box-shadow var(--transition);
  }
  .rd-item:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
  .rd-drop { position: relative; display: grid; color: var(--color-navy); flex-shrink: 0; }
  .rd-arrow { position: absolute; top: -6px; right: -12px; }
  .rd-item strong { display: block; font-size: clamp(1rem, 1.4vw, 1.3rem); }
  .rd-item span { font-size: clamp(0.9rem, 1.2vw, 1.15rem); }
  .rd-empty { padding: var(--space-md); text-align: center; font-style: italic; }
  .rd-request-wrap { display: flex; justify-content: center; }
  .rd-request { width: 62%; }

  /* ---------- Bloodbanks near you ---------- */
  .rd-banks { margin-top: clamp(40px, 6vw, 72px); }
  .rd-banks-title { color: var(--color-navy); font-size: clamp(2rem, 4.4vw, 4rem); line-height: 1.2; text-transform: uppercase; }
  .rd-search, .rd-nearest {
    display: flex; align-items: center; gap: 12px; max-width: 640px; margin-top: var(--space-sm);
    padding: 0 20px; min-height: 54px; background: var(--color-gray);
    border-radius: var(--radius-pill); color: var(--color-navy);
  }
  .rd-nearest { margin-top: var(--space-xs); font-style: italic; }
  .rd-search input {
    flex: 1; min-width: 0; background: none; border: none; outline: none;
    font: inherit; font-style: italic; padding: 12px 0; color: var(--color-text);
  }
  .rd-search button { background: none; color: var(--color-navy); display: grid; place-items: center; }
  .rd-map {
    position: relative; z-index: 0; margin-top: var(--space-md);
    height: clamp(260px, 36vw, 470px); border-radius: clamp(24px, 3vw, 48px);
    overflow: hidden; background: #d9d9d9;
  }

  /* ---------- Mobile ---------- */
  @media (max-width: 900px) {
    .rd-grid { grid-template-columns: 1fr; }
    .rd-request { width: 100%; }
  }
  @media (max-width: 480px) {
    .rd-tiles { gap: 8px; }
    .rd-tile { border-radius: 12px; }
  }
`;

const DEFAULT_TRACKER_STEPS = [
  { label: 'Request Sent', note: 'Your request is currently being reviewed. It may take a couple of minutes for the request to be approved. Please stand by.' },
  { label: 'Under Review', note: 'The blood bank is checking its stock and verifying your request.' },
  { label: 'Approved', note: 'Your request was approved. Please prepare to pick up the blood at the blood bank.' },
  { label: 'Released', note: 'Your blood has been released. Please coordinate with the blood bank staff.' },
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

const RECENT_DAYS = 90;
const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const daysBetween = (a, b) => (new Date(a) - new Date(b)) / 86400000;

// "2026-11-01" -> "November 01, 2026"
const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' });

// "2026-12-14T23:59" -> "Dec 14, 2026 - 11:59PM"
const formatStamp = (iso) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, '');
  return `${date} - ${time}`;
};

// Straight-line distance between two points, in km
const distanceKm = (a, b) => {
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
};

const dot = { radius: 9, color: '#cc0000', fillColor: '#cc0000', fillOpacity: 0.85 };

function RequesterDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/requests/dashboard')
      .then(({ data }) => {
        if (active) setDashboard(data);
      })
      .catch((err) => {
        if (active) setLoadError(getApiError(err, 'Could not load your dashboard.'));
      });
    return () => {
      active = false;
    };
  }, []);

  const patient = dashboard?.patient || {
    name: user?.fullName || 'Patient',
    userId: user?.patientId || user?.userId || '—',
    email: user?.email || '',
    bloodType: user?.bloodType || 'O+',
    photo: null,
  };
  const trackerSteps = dashboard?.trackerSteps || DEFAULT_TRACKER_STEPS;
  const request = dashboard?.activeRequest || null;
  const history = dashboard?.history || [];
  const bloodBanks = useMemo(() => dashboard?.bloodBanks || [], [dashboard?.bloodBanks]);
  const compatible = dashboard?.compatible || canReceiveFrom[patient.bloodType] || [];

  // ----- Request tracker -----
  const stepNow = request ? trackerSteps[request.step] : null;
  const fraction = request ? request.step / (trackerSteps.length - 1) : 0;

  // ----- History (as-of date, grouped like the donor page) -----
  const [asOf, setAsOf] = useState(''); // '' = as of today
  const dateRef = useRef(null);
  const reference = asOf || today;
  const received = history
    .filter((h) => !asOf || h.date <= asOf)
    .sort((a, b) => b.date.localeCompare(a.date));
  const groups = [
    { label: 'Recent', items: received.filter((h) => daysBetween(reference, h.date) <= RECENT_DAYS) },
    { label: 'Past', items: received.filter((h) => daysBetween(reference, h.date) > RECENT_DAYS) },
  ].filter((g) => g.items.length > 0);

  // ----- Nearest bloodbank map -----
  const [query, setQuery] = useState('');
  const [nearest, setNearest] = useState(null);
  const mapEl = useRef(null);
  const map = useRef(null);
  const pin = useRef(null);
  const markersLayer = useRef(null);

  useEffect(() => {
    if (map.current) return; // keeps React StrictMode from creating the map twice
    map.current = L.map(mapEl.current, { scrollWheelZoom: false }).setView([14.6, 121.03], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map.current);
    markersLayer.current = L.layerGroup().addTo(map.current);
    const t = setTimeout(() => map.current?.invalidateSize(), 900); // re-measure after the reveal animation
    return () => {
      clearTimeout(t);
      map.current?.remove();
      map.current = null;
      markersLayer.current = null;
    };
  }, []);

  useEffect(() => {
    if (!markersLayer.current) return;
    markersLayer.current.clearLayers();
    bloodBanks.forEach((b) =>
      L.circleMarker([b.lat, b.lng], dot).bindPopup(b.name).addTo(markersLayer.current)
    );
  }, [bloodBanks]);

  // Finds the place on OpenStreetMap, then shows it with the closest mock bloodbank
  async function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return setNearest(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ph&q=${encodeURIComponent(q)}`
      );
      const [hit] = await res.json();
      if (!hit) return setNearest(null);
      const here = { lat: parseFloat(hit.lat), lng: parseFloat(hit.lon) };
      const [closest] = bloodBanks
        .map((b) => ({ ...b, km: distanceKm(here, b) }))
        .sort((a, b) => a.km - b.km);
      setNearest(closest);
      pin.current?.remove();
      pin.current = L.circleMarker([here.lat, here.lng], { ...dot, color: '#0f0fd4', fillColor: '#0f0fd4' }).addTo(map.current);
      map.current.flyToBounds([[here.lat, here.lng], [closest.lat, closest.lng]], { padding: [60, 60], maxZoom: 15 });
    } catch {
      setNearest(null); // offline or blocked
    }
  }

  return (
    <div className="rd">
      <style href="fluidly-requester-dashboard" precedence="default">{css}</style>

      <div className="container rd-grid">
        {loadError && (
          <div className="rd-box rd-empty" style={{ gridColumn: '1 / -1', color: 'var(--color-primary)' }}>
            {loadError}
          </div>
        )}
        {/* LEFT: profile + compatibility */}
        <div className="rd-col">
          <Reveal>
            <div className="rd-profile">
              <Avatar name={patient.name} src={patient.photo} className="rd-avatar" />
              <h1 className="rd-welcome">Welcome, {patient.name}!</h1>
              <div className="rd-meta">
                <div>
                  <div className="rd-status"><span className="rd-dot" />Patient/Requester</div>
                  <div className="rd-id">User ID: {patient.userId}</div>
                </div>
                <div className="rd-type">Blood type<strong>{patient.bloodType}</strong></div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="rd-col">
              <div className="rd-bar">Blood Compatibility</div>
              <p className="rd-note">Here are the blood types that are compatible with yours:</p>
              <div className="rd-tiles">
                {compatible.map((t) => (
                  <button
                    type="button"
                    className="rd-tile"
                    key={t}
                    onClick={() => navigate(`/request?bloodType=${encodeURIComponent(t)}`)}
                    title={`Request compatible blood type ${t}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <Link to="/donate" className="rd-bar rd-btn">Apply as Donor</Link>
            </div>
          </Reveal>
        </div>

        {/* RIGHT: tracker, history, request button */}
        <div className="rd-col">
          <Reveal delay={100}>
            <div className="rd-tracker">
              <div className="rd-tracker-title"><span className="rd-dot" />Blood Request Tracker</div>
              {request ? (
                <>
                  <p className="rd-requested">
                    You recently requested {request.pints} pint{request.pints > 1 ? 's' : ''} of {request.bloodType} blood at {request.place}.
                  </p>
                  <div className="rd-track" role="img"
                    aria-label={`Step ${request.step + 1} of ${trackerSteps.length}: ${stepNow.label}`}>
                    <span className="rd-track-fill" style={{ width: `calc((100% - 32px) * ${fraction})` }} />
                    {trackerSteps.map((s, i) => (
                      <span key={s.label} className={`rd-step-dot ${i <= request.step ? 'done' : ''}`} title={s.label} />
                    ))}
                  </div>
                  <p className="rd-stamp">{stepNow.label} | {request.times[request.step] ? formatStamp(request.times[request.step]) : 'Updated'}</p>
                  <p className="rd-tracker-note">{stepNow.note}</p>
                </>
              ) : (
                <p className="rd-requested">You have no active blood request. Tap Request for Blood to start one.</p>
              )}
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="rd-col">
              <div className="rd-box rd-hhead">
                <h3>Patient’s History</h3>
                <span className="rd-asof">
                  <span className="rd-datewrap">
                    <button className="rd-asof-btn" onClick={() => dateRef.current?.showPicker?.()}
                      aria-label="Pick a date">
                      As of {asOf ? formatDate(asOf) : 'recently'} <CalendarDays size={26} />
                    </button>
                    <input ref={dateRef} className="rd-date-input" type="date" value={asOf}
                      onChange={(e) => setAsOf(e.target.value)} tabIndex={-1} aria-hidden="true" />
                  </span>
                  {asOf && (
                    <button className="rd-icon-btn" onClick={() => setAsOf('')} aria-label="Clear date">
                      <X size={18} />
                    </button>
                  )}
                </span>
              </div>

              <div className="rd-list">
                {groups.length === 0 && (
                  <div className="rd-box rd-empty">No requests on or before this date.</div>
                )}
                {groups.map((g) => (
                  <div className="rd-group" key={g.label}>
                    <div className="rd-divider">{g.label}</div>
                    {g.items.map((h) => (
                      <div className="rd-box rd-item" key={h.id}>
                        <span className="rd-drop">
                          <Droplet size={40} fill="currentColor" />
                          <ArrowDownLeft className="rd-arrow" size={20} strokeWidth={3} />
                        </span>
                        <div>
                          <strong>{formatDate(h.date)}</strong>
                          <span>
                            Received type {h.bloodType} of {h.pints} blood pint{h.pints > 1 ? 's' : ''} from {h.place}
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
            <div className="rd-request-wrap">
              <Link to="/request" className="rd-bar rd-btn rd-request">Request for Blood</Link>
            </div>
          </Reveal>
        </div>
      </div>

      {/* BOTTOM: bloodbanks near you */}
      <section className="container rd-banks">
        <Reveal>
          <h2 className="rd-banks-title">Bloodbanks<br />near you</h2>
          <form className="rd-search" onSubmit={handleSearch}>
            <MapPin size={24} />
            <input type="text" aria-label="Location" placeholder="Enter your location"
              value={query} onChange={(e) => setQuery(e.target.value)} />
            <button type="submit" aria-label="Search"><Search size={20} /></button>
          </form>
          {nearest && (
            <div className="rd-nearest">
              <MapPin size={20} /> Nearest bloodbank: {nearest.name} ({nearest.km.toFixed(1)} km away)
            </div>
          )}
          <div className="rd-map" ref={mapEl} />
        </Reveal>
      </section>
    </div>
  );
}

export default RequesterDashboard;