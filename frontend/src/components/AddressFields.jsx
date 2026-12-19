import FormInput from "./FormInput.jsx";
import { digitsOnly } from "../lib/validators.js";

/** prefix is "current" or "permanent"; field names become e.g. currentCity. */
export default function AddressFields({ prefix, disabled, errors = {}, onChange, ...props }) {
  const field = (name) => `${prefix}${name}`;
  const req = !disabled && !props.readOnly;

  return (
    <div className="grid grid-4">
      <FormInput
        {...props}
        onChange={onChange}
        disabled={disabled}
        required={req}
        error={errors[field("Province")]}
        name={field("Province")}
        label="Province/Region"
      />
      <FormInput
        {...props}
        onChange={onChange}
        disabled={disabled}
        required={req}
        error={errors[field("City")]}
        name={field("City")}
        label="City/Municipality"
      />
      <FormInput
        {...props}
        onChange={(name, val) => onChange(name, digitsOnly(val, 6))}
        disabled={disabled}
        required={req}
        error={errors[field("Zip")]}
        name={field("Zip")}
        label="Postal Zip Code"
        inputMode="numeric"
        maxLength={6}
        placeholder="e.g. 1101"
      />
      <FormInput
        {...props}
        onChange={onChange}
        disabled={disabled}
        required={req}
        error={errors[field("Barangay")]}
        name={field("Barangay")}
        label="Barangay"
      />
      <FormInput
        {...props}
        onChange={onChange}
        disabled={disabled}
        error={errors[field("Street")]}
        name={field("Street")}
        label="Street Line Address (optional)"
        full
      />
    </div>
  );
}
