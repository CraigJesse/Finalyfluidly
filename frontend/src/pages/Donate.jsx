import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, User, Droplet } from 'lucide-react';
import Reveal from '../components/Reveal';
import Button from '../components/Button';
import api, { getApiError } from '../lib/api';
import { digitsOnly, isValidEmail, isValidPhone, todayISO } from '../lib/validators';
import { useAuth } from '../auth/AuthContext';

/* ==== DONATE: list of needs -> donor form -> success ==== */

const css = `
  .dn { padding-block: var(--space-lg) var(--space-xl); }
  .dn-wrap { max-width: 900px; margin-inline: auto; }
  .dn-title { text-align: center; color: var(--color-navy); text-wrap: balance; font-size: clamp(2.2rem, 5.5vw, 4.5rem); }
  .dn-intro { text-align: center; font-style: italic; margin: var(--space-sm) auto var(--space-lg); max-width: 640px; }
  .dn-tabs { display: flex; justify-content: center; flex-wrap: wrap; gap: var(--space-xs); margin-bottom: var(--space-md); }
  .dn-tab { padding: 8px 20px; border-radius: var(--radius-pill); background: var(--color-gray); font-family: var(--font-sub); transition: background var(--transition), color var(--transition); }
  .dn-tab.on { background: var(--color-navy); color: var(--color-white); }
  .dn-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-md); }
  .dn-need, .dn-card { background: var(--color-white); border-radius: var(--radius-md); box-shadow: var(--shadow-md); }
  .dn-need { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; padding: var(--space-md); transition: transform var(--transition); }
  .dn-need:hover { transform: translateY(-4px); }
  .dn-need h3 { display: flex; gap: 8px; align-items: center; color: var(--color-navy); font-family: var(--font-sub); font-weight: 700; }
  .dn-type { display: flex; align-items: center; gap: 6px; color: var(--color-primary); font-family: var(--font-heading); font-size: 2rem; }
  .dn-match { font-size: 0.85rem; font-weight: 600; color: var(--color-blue); }
  .dn-need .dn-action { margin-top: auto; }
  .dn-card { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--space-sm); padding: clamp(20px, 4vw, 48px); }
  .dn-card h2, .dn-row, .dn-check, .dn-error { grid-column: 1 / -1; }
  .dn-card h2 { color: var(--color-primary); font-size: clamp(1.3rem, 2.2vw, 1.7rem); margin-top: var(--space-xs); }
  .dn-field { grid-column: span var(--span, 3); display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; font-family: var(--font-sub); font-size: 0.9rem; }
  .dn-field input, .dn-field select { width: 100%; height: 46px; font: inherit; font-size: 1rem; background: var(--color-white); color: var(--color-text); border: 1px solid #d5d5de; border-radius: var(--radius-sm); padding: 8px 12px; }
  .dn-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-sm); padding-bottom: 10px; border-bottom: 1px solid var(--color-gray); }
  .dn-row span:last-child { display: flex; gap: var(--space-sm); }
  .dn-check { display: flex; gap: 10px; align-items: flex-start; }
  .dn-check input { margin-top: 5px; accent-color: var(--color-primary); }
  .dn-error { color: var(--color-primary); font-size: 0.92rem; font-weight: 600; }
  .dn-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: var(--space-sm); margin-top: var(--space-md); }
  .dn-overlay { position: fixed; inset: 0; z-index: 200; display: grid; place-items: center; padding: var(--space-md); background: rgba(1, 3, 18, 0.55); }
  .dn-modal { background: var(--color-white); border-radius: var(--radius-md); padding: var(--space-lg); max-width: 440px; text-align: center; }
  .dn-modal p { margin-block: var(--space-sm) var(--space-md); }
  @media (max-width: 600px) {
    .dn-list { grid-template-columns: 1fr; }
    .dn-field { grid-column: 1 / -1; }
  }
`;

// Blood types each donor type can GIVE to
const canGiveTo = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};

const info = [
  ['lastName', 'Last name *', 'text', 2],
  ['firstName', 'First name *', 'text', 2],
  ['middleName', 'Middle name (optional)', 'text', 2, true],
  ['birthDate', 'Date of birth *', 'date', 2],
  ['sex', 'Sex *', ['Female', 'Male', 'Other'], 2],
  ['civilStatus', 'Civil status *', ['Single', 'Married', 'Widowed', 'Separated'], 2],
  ['address', 'Address *', 'text', 6],
  ['contact', 'Contact number *', 'tel', 3],
  ['email', 'Email (optional)', 'email', 3, true],
  ['occupation', 'Occupation *', 'text', 2],
  ['idType', 'Valid ID type *', 'text', 2],
  ['idNumber', 'Valid ID number *', 'text', 2],
  ['lastDonation', 'Last donation (blank if first time)', 'date', 3, true],
  ['pastCount', 'Previous donations *', 'number', 3],
  ['preferredDate', 'Preferred donation date *', 'date', 6],
];

const questions = [
  'Are you feeling well today?',
  'Fever, cough, or infection in the last 2 weeks?',
  'Taking any medication (antibiotics, aspirin, blood thinners)?',
  'Surgery or dental work in the last 6 months?',
  'Tattoo, piercing, or acupuncture in the last 12 months?',
  'Vaccinated recently?',
  'Traveled to a malaria-endemic area?',
  'Ever had hepatitis, HIV, syphilis, or malaria?',
  'Any high-risk exposure (multiple partners, needle sharing)?',
  'Alcohol in the last 24 hours?',
  'Eaten in the last 4 hours?',
  'Previously deferred or refused as a donor?',
];

const today = todayISO();
const isMinor = (birth) => birth && birth > `${Number(today.slice(0, 4)) - 18}${today.slice(4)}`;

function Donate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const role = user?.role === 'donor' ? 'donor' : 'requester';
  const myBloodType = user?.bloodType || 'O+';

  const [needs, setNeeds] = useState([]);
  const [filter, setFilter] = useState('All');
  const [need, setNeed] = useState(null);
  const [data, setData] = useState({ pastCount: '0' });
  const [checks, setChecks] = useState({ guardian: false, cleared: false, truthful: false, collection: false });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/blood-needs')
      .then(({ data: res }) => {
        if (active && Array.isArray(res.needs)) setNeeds(res.needs);
      })
      .catch(() => {});

    if (user) {
      api.get('/profile')
        .then(({ data: res }) => {
          if (!active || !res.profile) return;
          const p = res.profile;
          const addr = [p.currentStreet, p.currentBarangay, p.currentCity, p.currentProvince]
            .filter(Boolean)
            .join(', ');
          setData((prev) => ({
            ...prev,
            lastName: prev.lastName || p.lastName || '',
            firstName: prev.firstName || p.firstName || '',
            middleName: prev.middleName || p.middleName || '',
            birthDate: prev.birthDate || p.birthday || '',
            sex: prev.sex || p.gender || '',
            civilStatus: prev.civilStatus || p.civilStatus || '',
            address: prev.address || addr,
            contact: prev.contact || p.phonePrimary || '',
            email: prev.email || p.emailPrimary || '',
          }));
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [user]);

  const matches = (n) => (canGiveTo[myBloodType] || []).includes(n.type);
  const list = needs
    .filter((n) => filter === 'All' || n.kind === filter)
    .sort((a, b) => Number(matches(b)) - Number(matches(a)));

  const choose = (n) => {
    setNeed(n);
    setError('');
    window.scrollTo(0, 0);
  };

  const bind = (name) => ({
    name,
    value: data[name] ?? '',
    onChange: (e) => {
      const value = name === 'contact' ? digitsOnly(e.target.value, 13) : e.target.value;
      setData((prev) => ({ ...prev, [name]: value }));
    },
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!user) {
      navigate('/login', { state: { from: '/donate' } });
      return;
    }

    if (!isValidPhone(data.contact)) {
      setError('Contact number must be digits only (e.g., 09171234567).');
      return;
    }
    if (data.email && !isValidEmail(data.email)) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }
    if (isMinor(data.birthDate) && !checks.guardian) {
      setError('Parent or guardian consent is required for donors under 18.');
      return;
    }
    if (!checks.truthful || !checks.collection) {
      setError('Please confirm both consent checkboxes.');
      return;
    }

    const activeQuestions =
      role === 'requester'
        ? data.sex === 'Female'
          ? [...questions, 'Pregnant, breastfeeding, or menstruating?']
          : questions
        : [];

    const screenings = activeQuestions.map((q) => ({ question: q, answer: data[q] }));

    setSubmitting(true);
    try {
      await api.post('/donation-offers', {
        needId: need.id,
        lastName: data.lastName,
        firstName: data.firstName,
        middleName: data.middleName,
        birthDate: data.birthDate,
        sex: data.sex,
        civilStatus: data.civilStatus,
        address: data.address,
        contact: data.contact,
        email: data.email,
        occupation: data.occupation,
        idType: data.idType,
        idNumber: data.idNumber,
        lastDonation: data.lastDonation,
        pastCount: Number(data.pastCount || 0),
        preferredDate: data.preferredDate,
        guardianConsent: checks.guardian,
        sleepHours: data.sleepHours,
        medicalClearedDeclared: checks.cleared,
        truthfulConsent: checks.truthful,
        collectionConsent: checks.collection,
        screenings,
      });
      setDone(true);
    } catch (err) {
      setError(getApiError(err, 'Could not submit your donor form. Please review all fields.'));
    } finally {
      setSubmitting(false);
    }
  }

  const field = ([name, label, type, span, optional]) => (
    <label className="dn-field" key={name} style={{ '--span': span }}>
      {label}
      {Array.isArray(type) ? (
        <select {...bind(name)} required={!optional}>
          <option value="" disabled>Select</option>
          {type.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input
          {...bind(name)}
          type={type}
          required={!optional}
          inputMode={name === 'contact' || type === 'number' ? 'numeric' : undefined}
          placeholder={name === 'contact' ? '09171234567' : undefined}
          min={type === 'number' ? 0 : name === 'preferredDate' ? today : undefined}
          max={name === 'birthDate' || name === 'lastDonation' ? today : name === 'sleepHours' ? 24 : undefined}
        />
      )}
    </label>
  );

  const check = (key, text) => (
    <label className="dn-check" key={key}>
      <input
        type="checkbox"
        required
        checked={checks[key]}
        onChange={(e) => setChecks((prev) => ({ ...prev, [key]: e.target.checked }))}
      />
      {text}
    </label>
  );

  const yesNo = (q) => (
    <div className="dn-row" key={q} role="radiogroup" aria-label={q}>
      <span>{q}</span>
      <span>
        {['Yes', 'No'].map((a) => (
          <label key={a}>
            <input
              type="radio"
              name={q}
              required
              checked={data[q] === a}
              onChange={() => setData((prev) => ({ ...prev, [q]: a }))}
            /> {a}
          </label>
        ))}
      </span>
    </div>
  );

  return (
    <div className="dn">
      <style href="fluidly-donate" precedence="default">{css}</style>

      <div className="container dn-wrap">
        <h1 className="dn-title">{need ? 'Donor form' : 'Donate blood'}</h1>
        <p className="dn-intro">
          {need
            ? `You are offering to donate for ${need.name} (${need.type}).`
            : 'See who needs blood and choose where to help.'}
        </p>

        {!need ? (
          <>
            <div className="dn-tabs">
              {['All', 'Blood bank', 'Individual'].map((f) => (
                <button key={f} className={`dn-tab ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
            <Reveal>
              <div className="dn-list">
                {list.length === 0 && (
                  <p style={{ gridColumn: '1 / -1', textAlign: 'center', fontStyle: 'italic' }}>
                    No open blood needs right now.
                  </p>
                )}
                {list.map((n) => (
                  <article className="dn-need" key={n.id}>
                    <h3>{n.kind === 'Blood bank' ? <Building2 size={20} /> : <User size={20} />}{n.name}</h3>
                    <span className="dn-type"><Droplet size={26} fill="currentColor" />{n.type}</span>
                    <p>{n.pints} pint{n.pints > 1 ? 's' : ''} needed, {n.urgency.toLowerCase()}, {n.area}</p>
                    {matches(n) && <span className="dn-match">Compatible with your blood type</span>}
                    <div className="dn-action"><Button onClick={() => choose(n)}>Donate</Button></div>
                  </article>
                ))}
              </div>
            </Reveal>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="dn-card">
              <h2>Donor information</h2>
              {info.map(field)}
              {isMinor(data.birthDate) && check('guardian', 'I have written consent from my parent or guardian.')}

              {role === 'requester' && (
                <>
                  <h2>Medical clearance</h2>
                  {questions.map(yesNo)}
                  {data.sex === 'Female' && yesNo('Pregnant, breastfeeding, or menstruating?')}
                  {field(['sleepHours', 'Hours of sleep last night *', 'number', 6])}
                  {check('cleared', 'I declare that I am medically clear to donate blood.')}
                </>
              )}

              <h2>Consent</h2>
              {check('truthful', 'My answers are truthful.')}
              {check('collection', 'I consent to blood collection, testing, and use.')}
              {error && <p className="dn-error" role="alert">{error}</p>}
            </div>
            <div className="dn-actions">
              <Button variant="secondary" onClick={() => setNeed(null)}>Back</Button>
              <Button type="submit">{submitting ? 'Submitting...' : 'Submit donor form'}</Button>
            </div>
          </form>
        )}
      </div>

      {done && (
        <div className="dn-overlay">
          <div className="dn-modal" role="dialog" aria-modal="true" aria-labelledby="dn-done">
            <h2 id="dn-done">Thank you for offering to donate</h2>
            <p>Your form is waiting for review. Staff will confirm your eligibility and schedule.</p>
            <Button to="/">Go to dashboard</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Donate;
