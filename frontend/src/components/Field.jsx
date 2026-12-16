/* Small label + value pair used inside detail pop-ups */
function Field({ label, value, red }) {
  return (
    <div>
      <p className="field-label">{label}</p>
      <p className={`field-value${red ? ' red-text' : ''}`}>{value || '—'}</p>
    </div>
  );
}

export default Field;
