import { useState } from 'react';
import Modal from './Modal.jsx';
import { getApiError } from '../lib/api.js';
import { digitsOnly, isValidEmail, isValidPhone, todayISO } from '../lib/validators.js';

const BLOOD_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

/* Pop-up form used by "Add Donor" and "Add Patient" */
function PersonForm({ title, onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: '',
    bloodType: 'A+',
    sex: 'Female',
    birthday: '',
    email: '',
    contact: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => {
    const val = key === 'contact' ? digitsOnly(e.target.value, 13) : e.target.value;
    setForm((f) => ({ ...f, [key]: val }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Full name is required.');
    if (form.birthday && form.birthday > todayISO()) return setError('Birthday cannot be in the future.');
    if (!isValidPhone(form.contact)) {
      return setError('Contact number must be digits only (e.g., 09171234567).');
    }
    if (form.email.trim() && !isValidEmail(form.email)) {
      return setError('Please enter a valid email address or leave it blank.');
    }

    setSaving(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(getApiError(err, 'Could not save record. Please check your entries.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal onClose={onClose} label={title}>
      <h2 className="modal-title">{title}</h2>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <label className="form-field full">
            Full name *
            <input required value={form.name} onChange={set('name')} />
          </label>
          <label className="form-field">
            Blood type *
            <select value={form.bloodType} onChange={set('bloodType')}>
              {BLOOD_OPTIONS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Sex *
            <select value={form.sex} onChange={set('sex')}>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </label>
          <label className="form-field">
            Birthday (optional)
            <input type="date" max={todayISO()} value={form.birthday} onChange={set('birthday')} />
          </label>
          <label className="form-field">
            Contact number *
            <input
              required
              type="tel"
              inputMode="numeric"
              placeholder="09171234567"
              value={form.contact}
              onChange={set('contact')}
            />
          </label>
          <label className="form-field full">
            Email address (optional)
            <input type="email" placeholder="name@gmail.com" value={form.email} onChange={set('email')} />
          </label>
          <label className="form-field full">
            Address (optional)
            <input value={form.address} onChange={set('address')} />
          </label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions">
          <button type="button" className="btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default PersonForm;
