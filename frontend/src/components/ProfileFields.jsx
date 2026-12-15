/**
 * The three groups of profile fields. They are used editable on the
 * set-up page (one per step) and read-only on the profile page.
 *
 * Props: values (object), onChange(name, value), readOnly (boolean)
 */

function Input({ label, name, type = "text", options, values, onChange, readOnly, readonlyInput, disabled, full, ...rest }) {
  const value = values[name] ?? "";
  const className = "input-group" + (full ? " col-full" : "");

  // On the profile page everything is shown as a plain disabled input
  if (readOnly) {
    return (
      <div className={className}>
        <label>{label}</label>
        <input value={value} disabled readOnly />
      </div>
    );
  }

  const id = name;
  return (
    <div className={className}>
      <label htmlFor={id}>{label}</label>
      {options ? (
        <select id={id} name={name} value={value} disabled={disabled} onChange={(e) => onChange(name, e.target.value)}>
          <option value=""></option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          disabled={disabled}
          readOnly={readonlyInput}
          onChange={(e) => onChange(name, e.target.value)}
          {...rest}
        />
      )}
    </div>
  );
}

export function PersonalDetails(props) {
  return (
    <section className="form-section">
      <h2 className="section-title">Personal Details</h2>

      <p className="section-hint">Name</p>
      <div className="grid grid-4">
        <Input {...props} name="firstName" label="First name" />
        <Input {...props} name="middleName" label="Middle Name" />
        <Input {...props} name="lastName" label="Last Name" />
        <Input {...props} name="suffix" label="Suffix" />
      </div>

      <div className="grid grid-4">
        <Input {...props} name="age" label="Age" type="number" min="0" />
        <Input {...props} name="birthday" label="Birthday" type="date" />
        <Input {...props} name="gender" label="Gender" options={["Male", "Female", "Other"]} />
        <Input {...props} name="bloodType" label="Blood type" options={["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]} />
      </div>

      <div className="grid grid-2">
        <Input {...props} name="civilStatus" label="Civil Status" />
        <Input {...props} name="nationality" label="Nationality" />
      </div>
    </section>
  );
}

export function HealthDetails(props) {
  return (
    <section className="form-section">
      <h2 className="section-title">Health Details</h2>

      <p className="section-hint">Body Mass Index</p>
      <div className="grid grid-3">
        <Input {...props} name="height" label="Height (cm)" type="number" min="0" />
        <Input {...props} name="weight" label="Weight (kg)" type="number" min="0" />
        {/* BMI is calculated by the parent, never typed in */}
        <Input {...props} name="bmi" label="BMI" readonlyInput />
      </div>

      <p className="section-hint">Health History</p>
      <div className="grid grid-2">
        <Input {...props} name="clearedToDonate" label="Are you cleared to donate for blood?" options={["Yes", "No"]} />
        <Input {...props} name="recentIssues" label="Have you had any recent medical/health issues?" options={["Yes", "No"]} />
        <Input {...props} name="issueDetails" label="If yes, kindly list them down" full />
      </div>
    </section>
  );
}

function AddressFields({ prefix, disabled, ...props }) {
  const f = (name) => `${prefix}${name}`;
  return (
    <div className="grid grid-4">
      <Input {...props} disabled={disabled} name={f("Province")} label="Province/Region" />
      <Input {...props} disabled={disabled} name={f("City")} label="City/Municipality" />
      <Input {...props} disabled={disabled} name={f("Zip")} label="Postal Zip Code" />
      <Input {...props} disabled={disabled} name={f("Barangay")} label="Barangay" />
      <Input {...props} disabled={disabled} name={f("Street")} label="Street Line Address" full />
    </div>
  );
}

export function ContactDetails({ sameAddress, onSameAddressChange, ...props }) {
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
        <Input {...props} name="phonePrimary" label="Phone Number (Primary Contact)" type="tel" />
        <Input {...props} name="phoneSecondary" label="Phone Number (Secondary Contact)" type="tel" />
        <Input {...props} name="emailPrimary" label="Email Address (Primary Contact)" type="email" />
        <Input {...props} name="emailSecondary" label="Email Address (Secondary Contact)" type="email" />
      </div>
    </section>
  );
}
