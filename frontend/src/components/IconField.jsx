import { useState } from "react";
import EyeIcon from "./icons/EyeIcon.jsx";

/**
 * Icon + label + input row used on the sign up / log in forms.
 * Pass `password` to get a show / hide toggle.
 */
export default function IconField({ icon, id, label, password = false, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const type = password ? (visible ? "text" : "password") : inputProps.type || "text";

  return (
    <div className="field">
      {icon}
      <label htmlFor={id}>{label}</label>
      <input id={id} {...inputProps} type={type} required />
      {password && (
        <button
          className="toggle-password"
          type="button"
          aria-label="Show or hide password"
          onClick={() => setVisible((v) => !v)}
        >
          <EyeIcon />
        </button>
      )}
    </div>
  );
}
