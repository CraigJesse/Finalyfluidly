import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import PersonalDetails from "../components/PersonalDetails.jsx";
import HealthDetails from "../components/HealthDetails.jsx";
import ContactDetails from "../components/ContactDetails.jsx";
import AccountTypeStep from "../components/AccountTypeStep.jsx";
import Stepper from "../components/Stepper.jsx";
import { STORAGE_KEYS, saveJSON } from "../lib/storage.js";
import usePageTitle from "../lib/usePageTitle.js";

const ADDRESS_PARTS = ["Province", "City", "Zip", "Barangay", "Street"];
const TOTAL_STEPS = 4; // account type + 3 form sections

/** BMI = weight (kg) / height (m)². */
function calculateBmi(height, weight) {
  const heightM = parseFloat(height) / 100;
  const weightKg = parseFloat(weight);
  return heightM > 0 && weightKg > 0 ? (weightKg / heightM ** 2).toFixed(1) : "";
}

export default function ProfileSetupPage() {
  usePageTitle("Set Up Your Profile | Fluidly");
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [accountType, setAccountType] = useState("patient");
  const [values, setValues] = useState({});
  const [sameAddress, setSameAddress] = useState(false);

  const handleChange = (name, value) => setValues((prev) => ({ ...prev, [name]: value }));

  // Derived values: BMI and (when ticked) the permanent address
  const displayValues = useMemo(() => {
    const merged = { ...values, bmi: calculateBmi(values.height, values.weight) };
    if (sameAddress) {
      ADDRESS_PARTS.forEach((part) => {
        merged[`permanent${part}`] = values[`current${part}`] ?? "";
      });
    }
    return merged;
  }, [values, sameAddress]);

  const isLastStep = step === TOTAL_STEPS - 1;
  const fieldProps = { values: displayValues, onChange: handleChange };

  function handleNext() {
    if (!isLastStep) {
      setStep(step + 1);
      return;
    }
    saveJSON(STORAGE_KEYS.profile, { ...displayValues, accountType });
    navigate("/profile");
  }

  return (
    <Layout signedIn activeNav="account">
      <h1 className="page-title">Let's set-up your <span className="text-red">profile</span></h1>
      <p className="page-subtitle">Provide the necessary data to continue using fluidly.</p>

      <Stepper total={TOTAL_STEPS} current={step} />

      <form onSubmit={(e) => e.preventDefault()} noValidate>
        {step === 0 && <AccountTypeStep accountType={accountType} onChange={setAccountType} />}

        {step === 1 && <PersonalDetails {...fieldProps} />}
        {step === 2 && <HealthDetails {...fieldProps} />}
        {step === 3 && (
          <ContactDetails
            {...fieldProps}
            sameAddress={sameAddress}
            onSameAddressChange={setSameAddress}
          />
        )}

        <div className="step-actions">
          {step > 0 && (
            <button className="btn btn-grey" type="button" onClick={() => setStep(step - 1)}>
              Back
            </button>
          )}
          <button className="btn btn-primary" type="button" onClick={handleNext}>
            {isLastStep ? "Save Profile" : "Next"}
          </button>
        </div>
      </form>
    </Layout>
  );
}
