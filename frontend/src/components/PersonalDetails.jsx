import FormInput from "./FormInput.jsx";
import { todayISO } from "../lib/validators.js";

const GENDERS = ["Male", "Female", "Other"];
const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const CIVIL_STATUSES = ["Single", "Married", "Widowed", "Separated"];

/** Props: values, onChange, readOnly, errors */
export default function PersonalDetails({ errors = {}, ...props }) {
  return (
    <section className="form-section">
      <h2 className="section-title">Personal Details</h2>

      <p className="section-hint">Name</p>
      <div className="grid grid-4">
        <FormInput {...props} name="firstName" label="First name" required={!props.readOnly} error={errors.firstName} />
        <FormInput {...props} name="middleName" label="Middle Name (opt.)" error={errors.middleName} />
        <FormInput {...props} name="lastName" label="Last Name" required={!props.readOnly} error={errors.lastName} />
        <FormInput {...props} name="suffix" label="Suffix (opt.)" placeholder="Jr., III" error={errors.suffix} />
      </div>

      <div className="grid grid-4">
        <FormInput {...props} name="age" label="Age" type="number" readonlyInput placeholder="Auto" error={errors.age} />
        <FormInput {...props} name="birthday" label="Birthday" type="date" max={todayISO()} required={!props.readOnly} error={errors.birthday} />
        <FormInput {...props} name="gender" label="Gender" options={GENDERS} required={!props.readOnly} error={errors.gender} />
        <FormInput {...props} name="bloodType" label="Blood type" options={BLOOD_TYPES} required={!props.readOnly} error={errors.bloodType} />
      </div>

      <div className="grid grid-2">
        <FormInput {...props} name="civilStatus" label="Civil Status (optional)" options={CIVIL_STATUSES} error={errors.civilStatus} />
        <FormInput {...props} name="nationality" label="Nationality (optional)" placeholder="e.g. Filipino" error={errors.nationality} />
      </div>
    </section>
  );
}
