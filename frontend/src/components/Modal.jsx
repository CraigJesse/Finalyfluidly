import { useEffect } from 'react';
import { IoClose } from 'react-icons/io5';

/* Centered pop-up. Closes with the X button, the Escape key, or a click outside. */
function Modal({ onClose, children, label }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <IoClose />
        </button>
        {children}
      </div>
    </div>
  );
}

export default Modal;
