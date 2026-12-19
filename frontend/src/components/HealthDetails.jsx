import FormInput from "./FormInput.jsx";

const YES_NO = ["Yes", "No"];

/** Props: values, onChange, readOnly, errors, isDonor. BMI is calculated by the parent. */
export default function HealthDetails({ errors = {}, isDonor = false, ...props }) {
  const recentYes = props.values?.recentIssues === "Yes";

  return (
    <section className="form-section">
      <h2 className="section-title">Health Details</h2>

      <p className="section-hint">Body Mass Index</p>
      <div className="grid grid-3">
        <FormInput
          {...props}
          name="height"
          label={isDonor ? "Height (cm)" : "Height (cm, opt.)"}
          type="number"
          min="50"
          max="250"
          step="0.1"
          required={!props.readOnly && isDonor}
          error={errors.height}
        />
        <FormInput
          {...props}
          name="weight"
          label={isDonor ? "Weight (kg)" : "Weight (kg, opt.)"}
          type="number"
          min="20"
          max="300"
          step="0.1"
          required={!props.readOnly && isDonor}
          error={errors.weight}
        />
        <FormInput {...props} name="bmi" label="BMI" readonlyInput placeholder="Auto" error={errors.bmi} />
      </div>

      <p className="section-hint">Health History</p>
      <div className="grid grid-2">
        <FormInput
          {...props}
          name="clearedToDonate"
          label="Are you cleared to donate for blood?"
          options={YES_NO}
          required={!props.readOnly}
          error={errors.clearedToDonate}
        />
        <FormInput
          {...props}
          name="recentIssues"
          label="Have you had any recent medical/health issues?"
          options={YES_NO}
          required={!props.readOnly}
          error={errors.recentIssues}
        />
        <FormInput
          {...props}
          name="issueDetails"
          label={recentYes ? "Please list your recent medical/health issues" : "If yes, kindly list them down (optional)"}
          required={!props.readOnly && recentYes}
          error={errors.issueDetails}
          full
        />
      </div>
    </section>
  );
}
