import FormInput from "./FormInput.jsx";

const GENDERS = ["Male", "Female", "Other"];
const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

/** Props: values, onChange, readOnly */
export default function PersonalDetails(props) {
  return (
    <section className="form-section">
      <h2 className="section-title">Personal Details</h2>

      <p className="section-hint">Name</p>
      <div className="grid grid-4">
        <FormInput {...props} name="firstName" label="First name" />
        <FormInput {...props} name="middleName" label="Middle Name" />
        <FormInput {...props} name="lastName" label="Last Name" />
        <FormInput {...props} name="suffix" label="Suffix" />
      </div>

      <div className="grid grid-4">
        <FormInput {...props} name="age" label="Age" type="number" min="0" />
        <FormInput {...props} name="birthday" label="Birthday" type="date" />
        <FormInput {...props} name="gender" label="Gender" options={GENDERS} />
        <FormInput {...props} name="bloodType" label="Blood type" options={BLOOD_TYPES} />
      </div>

      <div className="grid grid-2">
        <FormInput {...props} name="civilStatus" label="Civil Status" />
        <FormInput {...props} name="nationality" label="Nationality" />
      </div>
    </section>
  );
}
