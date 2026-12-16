import { useEffect, useState } from 'react';
import { IoClose } from 'react-icons/io5';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LOCATIONS = ['Sta. Mesa Branch'];
const MAX_UNITS = 2;

// "2026-12-16" -> "Dec. 16, 2026" (same format as the donation history table)
function formatDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${MONTHS[Number(m) - 1]}. ${d}, ${y}`;
}

function todayISO() {
  const n = new Date();
  const p = (v) => String(v).padStart(2, '0');
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}

/**
 * Admin form for recording a new donation for a donor.
 *
 * Props:
 *   donor    – the donor the donation is recorded for ({ name, bloodType, ... })
 *   onClose  – called when the modal should close
 *   onSubmit – called with { date, location, units } (date is already formatted,
 *              e.g. "Dec. 16, 2026"); wire this to your DataContext
 */
function RecordDonationModal({ donor, onClose, onSubmit }) {
  const [date, setDate] = useState(todayISO());
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [units, setUnits] = useState(1);
  const [error, setError] = useState('');

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation(); // keep the donor details modal open
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!date) return setError('Please choose the donation date.');
    if (date > todayISO()) return setError('Donation date cannot be in the future.');
    if (!location.trim()) return setError('Please enter the donation location.');
    const n = Number(units);
    if (!Number.isInteger(n) || n < 1 || n > MAX_UNITS) {
      return setError(`Units must be a whole number from 1 to ${MAX_UNITS}.`);
    }
    onSubmit({ date: formatDate(date), location: location.trim(), units: n });
    onClose();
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
              {LOCATIONS.map((l) => (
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
          <button type="submit" className="btn btn-primary">
            Save Donation
          </button>
        </div>
      </form>
    </div>
  );
}

export default RecordDonationModal;
