import { IoWater } from 'react-icons/io5';

/* Red blood drop with the blood type written inside it */
function Drop({ label, size = 44, className = 'tile-drop' }) {
  return (
    <div className={className}>
      <IoWater size={size} />
      <span>{label}</span>
    </div>
  );
}

export default Drop;
