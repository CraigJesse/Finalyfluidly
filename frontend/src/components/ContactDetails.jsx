import FormInput from "./FormInput.jsx";
import AddressFields from "./AddressFields.jsx";
import { digitsOnly } from "../lib/validators.js";

/** Props: values, onChange, readOnly, sameAddress, onSameAddressChange, errors */
export default function ContactDetails({ sameAddress, onSameAddressChange, errors = {}, onChange, ...props }) {
  return (
    <section className="form-section">
      <h2 className="section-title">Contact and Address Details</h2>

      <p className="section-hint">Current Address</p>
      <AddressFields prefix="current" errors={errors} onChange={onChange} {...props} />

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
      <AddressFields prefix="permanent" disabled={sameAddress} errors={errors} onChange={onChange} {...props} />

      <p className="section-hint">Contact details</p>
      <div className="grid grid-2">
        <FormInput
          {...props}
          onChange={(name, val) => onChange(name, digitsOnly(val, 13))}
          name="phonePrimary"
          label="Phone Number (Primary Contact)"
          type="tel"
          inputMode="numeric"
          placeholder="09171234567"
          required={!props.readOnly}
          error={errors.phonePrimary}
        />
        <FormInput
          {...props}
          onChange={(name, val) => onChange(name, digitsOnly(val, 13))}
          name="phoneSecondary"
          label="Phone Number (Secondary, optional)"
          type="tel"
          inputMode="numeric"
          placeholder="09XXXXXXXXX"
          error={errors.phoneSecondary}
        />
        <FormInput
          {...props}
          onChange={onChange}
          name="emailPrimary"
          label="Email Address (Primary Contact)"
          type="email"
          placeholder="name@gmail.com"
          required={!props.readOnly}
          error={errors.emailPrimary}
        />
        <FormInput
          {...props}
          onChange={onChange}
          name="emailSecondary"
          label="Email Address (Secondary, optional)"
          type="email"
          placeholder="backup@gmail.com"
          error={errors.emailSecondary}
        />
      </div>
    </section>
  );
}
