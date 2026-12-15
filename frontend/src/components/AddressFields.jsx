import FormInput from "./FormInput.jsx";

/** prefix is "current" or "permanent"; field names become e.g. currentCity. */
export default function AddressFields({ prefix, disabled, ...props }) {
  const field = (name) => `${prefix}${name}`;
  return (
    <div className="grid grid-4">
      <FormInput {...props} disabled={disabled} name={field("Province")} label="Province/Region" />
      <FormInput {...props} disabled={disabled} name={field("City")} label="City/Municipality" />
      <FormInput {...props} disabled={disabled} name={field("Zip")} label="Postal Zip Code" />
      <FormInput {...props} disabled={disabled} name={field("Barangay")} label="Barangay" />
      <FormInput {...props} disabled={disabled} name={field("Street")} label="Street Line Address" full />
    </div>
  );
}
