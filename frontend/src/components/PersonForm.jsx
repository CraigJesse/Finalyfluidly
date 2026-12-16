import { useState } from 'react';
import Modal from './Modal.jsx';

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

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    onSubmit(form);
    onClose();
  };

  return (
    <Modal onClose={onClose} label={title}>
      <h2 className="modal-title">{title}</h2>
      <form onSubmit={submit}>
        <div className="form-grid">
          <label className="form-field full">
            Full name
            <input required value={form.name} onChange={set('name')} />
          </label>
          <label className="form-field">
            Blood type
            <select value={form.bloodType} onChange={set('bloodType')}>
              {BLOOD_OPTIONS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Sex
            <select value={form.sex} onChange={set('sex')}>
              <option>Female</option>
              <option>Male</option>
            </select>
          </label>
          <label className="form-field">
            Birthday
            <input type="date" value={form.birthday} onChange={set('birthday')} />
          </label>
          <label className="form-field">
            Contact number
            <input required placeholder="09XX XXX XXXX" value={form.contact} onChange={set('contact')} />
          </label>
          <label className="form-field full">
            Email address
            <input type="email" value={form.email} onChange={set('email')} />
          </label>
          <label className="form-field full">
            Address
            <input value={form.address} onChange={set('address')} />
          </label>
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default PersonForm;
