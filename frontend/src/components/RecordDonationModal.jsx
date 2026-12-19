import { useEffect, useState } from 'react';
import { IoClose } from 'react-icons/io5';
import { useData } from '../data/DataContext.jsx';
import { getApiError } from '../lib/api.js';
import { todayISO } from '../lib/validators.js';

const FALLBACK_LOCATIONS = [
  'Sta. Mesa Branch',
  'Navotas Branch',
  'Quezon City Blood Bank',
  'Diliman Campus Blood Bank',
  'Metro Manila Blood Center',
  'Makati Community Blood Center',
];
const MAX_UNITS = 2;

function RecordDonationModal({ donor, onClose, onSubmit }) {
  const { bloodBanks } = useData();
  const locations = bloodBanks.length ? bloodBanks.map((b) => b.name) : FALLBACK_LOCATIONS;

  const [date, setDate] = useState(todayISO());
  const [location, setLocation] = useState(locations[0]);
  const [units, setUnits] = useState(1);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!date) return setError('Please choose the donation date.');
    if (date > todayISO()) return setError('Donation date cannot be in the future.');
    if (!location.trim()) return setError('Please select the donation location.');
    const n = Number(units);
    if (!Number.isInteger(n) || n < 1 || n > MAX_UNITS) {
      return setError(`Units must be a whole number from 1 to ${MAX_UNITS}.`);
    }

    setSaving(true);
    try {
      await onSubmit({ date, location: location.trim(), units: n });
      onClose();
    } catch (err) {
      setError(getApiError(err, 'Could not record donation. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-donation-title"
        onSubmit={handleSubmit}
        noValidate
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <IoClose />
        </button>

        <h2 className="modal-title" id="record-donation-title">Record Donation</h2>
        <p className="modal-sub">Add a new donation to this donor&apos;s history.</p>
        <hr />

        <div className="form-grid">
          <label className="form-field">
            Donor
            <input type="text" value={donor?.name ?? ''} readOnly />
          </label>

          <label className="form-field">
            Blood Type
            <input type="text" value={donor?.bloodType ?? ''} readOnly disabled />
          </label>

          <label className="form-field">
            Donation Date
            <input
              type="date"
              value={date}
              max={todayISO()}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label className="form-field">
            Units Donated
            <input
              type="number"
              min="1"
              max={MAX_UNITS}
              step="1"
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              required
            />
          </label>

          <label className="form-field full">
            Donation Location
            <select value={location} onChange={(e) => setLocation(e.target.value)}>
              {locations.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </label>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="form-actions">
          <button type="button" className="btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Donation'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default RecordDonationModal;
