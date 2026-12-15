import { IoWater } from 'react-icons/io5';

/* Small white card with a label, a big number and a red drop icon */
function StatCard({ label, value, className = '' }) {
  return (
    <div className={`stat-card ${className}`}>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      <span className="stat-icon" aria-hidden="true">
        <IoWater />
      </span>
    </div>
  );
}

export default StatCard;
