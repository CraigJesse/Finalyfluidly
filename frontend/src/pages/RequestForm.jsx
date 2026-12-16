import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import Reveal from '../components/Reveal';
import Button from '../components/Button';

/* ==== BLOOD REQUEST: form -> payment -> success ==== */

const css = `
  .rq { padding-block: var(--space-lg) var(--space-xl); }
  .rq-narrow { max-width: 900px; margin-inline: auto; }
  .rq-title { text-align: center; color: var(--color-navy); text-wrap: balance; font-size: clamp(2.2rem, 5.5vw, 4.5rem); }
  .rq-intro { text-align: center; font-style: italic; margin: var(--space-sm) auto var(--space-lg); max-width: 640px; }
  .rq-card {
    display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--space-sm);
    background: var(--color-white); border-radius: var(--radius-md);
    box-shadow: var(--shadow-md); padding: clamp(20px, 4vw, 48px);
  }
  .rq-card h2 { grid-column: 1 / -1; color: var(--color-primary); font-size: clamp(1.3rem, 2.2vw, 1.7rem); margin-top: var(--space-xs); }
  .rq-field { grid-column: span var(--span, 6); display: flex; flex-direction: column; gap: 4px; font-family: var(--font-sub); font-size: 0.9rem; }
  .rq-field input, .rq-field select, .rq-field textarea {
    width: 100%; height: 46px; font: inherit; font-size: 1rem; background: var(--color-white); color: var(--color-text);
    border: 1px solid #d5d5de; border-radius: var(--radius-sm); padding: 8px 12px;
  }
  .rq-field textarea { height: auto; min-height: 90px; resize: vertical; }
  .rq-field input[readonly] { background: var(--color-gray); }
  .rq-field :focus { outline: 2px solid var(--color-blue); border-color: transparent; }
  .rq-option {
    grid-column: span var(--span, 3); display: flex; align-items: center; gap: 12px; cursor: pointer;
    background: var(--color-white); border: 1px solid #e3e3ea; border-radius: var(--radius-sm);
    box-shadow: var(--shadow-sm); padding: 16px 18px;
    transition: transform var(--transition), box-shadow var(--transition), border-color var(--transition);
  }
  .rq-option:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
  .rq-option:has(:checked) { border-color: var(--color-primary); }
  .rq-option input { accent-color: var(--color-primary); }
  @media (max-width: 600px) {
    .rq-field, .rq-option { grid-column: 1 / -1; }
  }
  .rq-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: var(--space-sm); margin-top: var(--space-md); }
  .rq-overlay { position: fixed; inset: 0; z-index: 200; display: grid; place-items: center; padding: var(--space-md); background: rgba(1, 3, 18, 0.55); }
  .rq-modal { background: var(--color-white); border-radius: var(--radius-md); padding: var(--space-lg); max-width: 440px; text-align: center; }
  .rq-modal h2 { color: var(--color-navy); margin-bottom: var(--space-sm); }
  .rq-modal p { margin-bottom: var(--space-md); }
`;

const isLoggedIn = true; // mock; replace with the real login check

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Column span of each field (6 = full row)
const spans = {
  requestFor: 2, patientName: 4, birthDate: 2, age: 1, sex: 1, patientBloodType: 2,
  contact: 3, email: 3, bloodType: 2, component: 2, pints: 2,
  urgency: 3, dateNeeded: 3, hospital: 3, physician: 3,
};

// full years since a "YYYY-MM-DD" birth date
const getAge = (birth) => {
  if (!birth) return '';
  const today = localNow().slice(0, 10);
  return today.slice(0, 4) - birth.slice(0, 4) - (today.slice(5) < birth.slice(5) ? 1 : 0);
};

// [name, label, type or options, optional?]
const sections = [
  ['Patient information', [
    ['requestFor', 'Requesting for', ['Myself', 'Someone else']],
    ['patientName', 'Patient full name', 'text'],
    ['birthDate', 'Date of birth', 'date'],
    ['age', 'Age', 'age', true],
    ['sex', 'Sex', ['Female', 'Male']],
    ['patientBloodType', 'Patient blood type', [...bloodTypes, 'Unknown']],
    ['contact', 'Contact number', 'tel'],
    ['email', 'Email (optional)', 'email', true],
    ['address', 'Address', 'text'],
  ]],
  ['Request details', [
    ['bloodType', 'Blood type needed', bloodTypes],
    ['component', 'Blood component', ['Whole blood', 'Packed red cells', 'Platelets', 'Fresh frozen plasma']],
    ['pints', 'Number of units (pints)', 'number'],
    ['urgency', 'Urgency', ['Routine', 'Urgent', 'Emergency']],
    ['dateNeeded', 'Date needed', 'date'],
    ['hospital', 'Hospital', 'text'],
    ['physician', 'Attending physician', 'text'],
    ['place', 'Preferred blood bank', ['Quezon City Blood Bank', 'Diliman Campus Blood Bank', 'Metro Manila Blood Center', 'Makati Community Blood Center']],
    ['reason', 'Reason or diagnosis', 'textarea'],
  ]],
];

const payments = [
  ['Pay individually using your', ['GCash', 'Maya', 'Debit or credit card', 'Fluidly credits']],
  ['Pay under hospital or organization', ['Hospital', 'Blood bank', 'Organization']],
];

// local time as "YYYY-MM-DDTHH:mm"
const localNow = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

function Request() {
  const [step, setStep] = useState('form'); // 'form' | 'payment' | 'done'
  const [data, setData] = useState({});
  const [payment, setPayment] = useState('');

  if (!isLoggedIn) return <Navigate to="/signin" replace />;

  const goTo = (next) => {
    setStep(next);
    window.scrollTo(0, 0);
  };

  function handleForm(e) {
    e.preventDefault();
    goTo('payment');
  }

  function handlePayment(e) {
    e.preventDefault();
    // BACKEND: send { ...data, payment } to the API for admin review
    // Mock: save only what the requester dashboard's tracker needs
    localStorage.setItem('fluidly-request', JSON.stringify({
      bloodType: data.bloodType, pints: Number(data.pints), place: data.place,
      step: 0, times: [localNow(), null, null, null],
    }));
    setStep('done');
  }

  const field = ([name, label, type, optional]) => {
    const props = {
      name,
      required: !optional,
      value: data[name] ?? '',
      onChange: (e) => setData({ ...data, [name]: e.target.value }),
    };
    let control;
    if (type === 'age') {
      control = <input name={name} value={getAge(data.birthDate)} placeholder="Auto" readOnly />;
    } else if (Array.isArray(type)) {
      control = (
        <select {...props}>
          <option value="" disabled>Select</option>
          {type.map((o) => <option key={o}>{o}</option>)}
        </select>
      );
    } else if (type === 'textarea') {
      control = <textarea {...props} />;
    } else {
      const today = localNow().slice(0, 10);
      control = (
        <input {...props} type={type}
          min={type === 'number' ? 1 : name === 'dateNeeded' ? today : undefined}
          max={type === 'number' ? 10 : name === 'birthDate' ? today : undefined} />
      );
    }
    return <label className="rq-field" key={name} style={{ '--span': spans[name] }}>{label}{control}</label>;
  };

  return (
    <div className="rq">
      <style href="fluidly-request" precedence="default">{css}</style>

      <div className="container rq-narrow">
        <h1 className="rq-title">{step === 'form' ? 'Submit a blood request form' : 'Payment method'}</h1>
        <p className="rq-intro">
          {step === 'form'
            ? 'Fill in the patient and request details. For a life-threatening emergency, contact the hospital or blood bank directly.'
            : 'Blood is donated, not sold. Payment covers processing, such as testing, storage and handling.'}
        </p>

        <Reveal key={step === 'form' ? 'form' : 'payment'}>
          {step === 'form' ? (
            <form onSubmit={handleForm}>
              <div className="rq-card">
                {sections.map(([title, fields]) => (
                  <div className="rq-card-group" key={title} style={{ display: 'contents' }}>
                    <h2>{title}</h2>
                    {fields.map(field)}
                  </div>
                ))}
              </div>
              <div className="rq-actions">
                <Button to="/" variant="secondary">Cancel</Button>
                <Button type="submit">Continue to payment</Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePayment}>
              <div className="rq-card">
                {payments.map(([title, options]) => (
                  <div key={title} style={{ display: 'contents' }}>
                    <h2>{title}</h2>
                    {options.map((o) => {
                      const value = `${title}: ${o}`;
                      return (
                        <label className="rq-option" key={o} style={{ '--span': options.length === 3 ? 2 : 3 }}>
                          <input type="radio" name="payment" required value={value}
                            checked={payment === value} onChange={() => setPayment(value)} />
                          {o}
                        </label>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="rq-actions">
                <Button variant="secondary" onClick={() => goTo('form')}>Back</Button>
                <Button type="submit">Confirm request</Button>
              </div>
            </form>
          )}
        </Reveal>
      </div>

      {step === 'done' && (
        <div className="rq-overlay">
          <div className="rq-modal" role="dialog" aria-modal="true" aria-labelledby="rq-done">
            <h2 id="rq-done">Your request is in transit</h2>
            <p>It has been sent to the admin for review. Wait for updates on your dashboard.</p>
            <Button to="/">Go to dashboard</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Request;