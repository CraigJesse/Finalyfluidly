import FormInput from "./FormInput.jsx";
import AddressFields from "./AddressFields.jsx";

/** Props: values, onChange, readOnly, sameAddress, onSameAddressChange */
export default function ContactDetails({ sameAddress, onSameAddressChange, ...props }) {
  return (
    <section className="form-section">
      <h2 className="section-title">Contact and Address Details</h2>

      <p className="section-hint">Current Address</p>
      <AddressFields prefix="current" {...props} />

      <p className="section-hint">Permanent Address</p>
      {!props.readOnly && (
        <label className="checkbox-row">
          <input
            id="same-address"
            type="checkbox"
            checked={!!sameAddress}
            onChange={(e) => onSameAddressChange(e.target.checked)}
          />{" "}
          Same as Current Address
        </label>
      )}
      <AddressFields prefix="permanent" disabled={sameAddress} {...props} />

      <p className="section-hint">Contact details</p>
      <div className="grid grid-2">
        <FormInput {...props} name="phonePrimary" label="Phone Number (Primary Contact)" type="tel" />
        <FormInput {...props} name="phoneSecondary" label="Phone Number (Secondary Contact)" type="tel" />
        <FormInput {...props} name="emailPrimary" label="Email Address (Primary Contact)" type="email" />
        <FormInput {...props} name="emailSecondary" label="Email Address (Secondary Contact)" type="email" />
      </div>
    </section>
  );
}
