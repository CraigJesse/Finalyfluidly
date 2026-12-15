import FormInput from "./FormInput.jsx";

const YES_NO = ["Yes", "No"];

/** Props: values, onChange, readOnly. BMI is calculated by the parent. */
export default function HealthDetails(props) {
  return (
    <section className="form-section">
      <h2 className="section-title">Health Details</h2>

      <p className="section-hint">Body Mass Index</p>
      <div className="grid grid-3">
        <FormInput {...props} name="height" label="Height (cm)" type="number" min="0" />
        <FormInput {...props} name="weight" label="Weight (kg)" type="number" min="0" />
        <FormInput {...props} name="bmi" label="BMI" readonlyInput />
      </div>

      <p className="section-hint">Health History</p>
      <div className="grid grid-2">
        <FormInput {...props} name="clearedToDonate" label="Are you cleared to donate for blood?" options={YES_NO} />
        <FormInput {...props} name="recentIssues" label="Have you had any recent medical/health issues?" options={YES_NO} />
        <FormInput {...props} name="issueDetails" label="If yes, kindly list them down" full />
      </div>
    </section>
  );
}
