import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import PersonalDetails from "../components/PersonalDetails.jsx";
import HealthDetails from "../components/HealthDetails.jsx";
import ContactDetails from "../components/ContactDetails.jsx";
import AccountTypeStep from "../components/AccountTypeStep.jsx";
import Stepper from "../components/Stepper.jsx";
import usePageTitle from "../lib/usePageTitle.js";
import api, { getApiError, getApiFieldErrors } from "../lib/api.js";
import {
  ZIP_REGEX,
  calculateAge,
  calculateBmi,
  isValidEmail,
  isValidPhone,
  todayISO,
} from "../lib/validators.js";
import { useAuth } from "../auth/AuthContext.jsx";

const ADDRESS_PARTS = ["Province", "City", "Zip", "Barangay", "Street"];
const TOTAL_STEPS = 4; // account type + 3 form sections

export default function ProfileSetupPage() {
  usePageTitle("Set Up Your Profile | Fluidly");
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  const [step, setStep] = useState(0);
  const [accountType, setAccountType] = useState(user?.role === "donor" ? "donor" : "patient");
  const [values, setValues] = useState({});
  const [sameAddress, setSameAddress] = useState(false);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [loading, setLoading] = useState(() => Boolean(user));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    (async () => {
      try {
        const { data } = await api.get("/profile");
        if (!active) return;
        const p = data.profile || {};
        setAccountType(p.accountType === "donor" ? "donor" : user?.role === "donor" ? "donor" : "patient");
        setSameAddress(Boolean(p.sameAddress));
        setValues({
          ...p,
          emailPrimary: p.emailPrimary || data.user?.email || "",
          phonePrimary: p.phonePrimary || data.user?.phone || "",
        });
      } catch (err) {
        if (active) setBanner(getApiError(err, "Could not load your saved profile."));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  const handleChange = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const copy = { ...prev };
      delete copy[name];
      return copy;
    });
  };

  // Derived values: age, BMI, and (when ticked) the permanent address
  const displayValues = useMemo(() => {
    const merged = {
      ...values,
      age: calculateAge(values.birthday),
      bmi: calculateBmi(values.height, values.weight),
    };
    if (sameAddress) {
      ADDRESS_PARTS.forEach((part) => {
        merged[`permanent${part}`] = values[`current${part}`] ?? "";
      });
    }
    return merged;
  }, [values, sameAddress]);

  function validateStep(s) {
    const nextErrors = {};
    const v = displayValues;

    if (s === 1) {
      if (!v.firstName?.trim()) nextErrors.firstName = "Required.";
      if (!v.lastName?.trim()) nextErrors.lastName = "Required.";
      if (!v.birthday) nextErrors.birthday = "Required.";
      else if (v.birthday > todayISO()) nextErrors.birthday = "Cannot be in the future.";
      if (!v.gender) nextErrors.gender = "Required.";
      if (!v.bloodType) nextErrors.bloodType = "Required.";
    }

    if (s === 2) {
      const h = Number(v.height);
      const w = Number(v.weight);
      if (accountType === "donor" && !v.height) nextErrors.height = "Required for donors.";
      else if (v.height && (!Number.isFinite(h) || h < 50 || h > 250)) nextErrors.height = "50–250 cm.";
      if (accountType === "donor" && !v.weight) nextErrors.weight = "Required for donors.";
      else if (v.weight && (!Number.isFinite(w) || w < 20 || w > 300)) nextErrors.weight = "20–300 kg.";
      if (!v.clearedToDonate) nextErrors.clearedToDonate = "Required.";
      if (!v.recentIssues) nextErrors.recentIssues = "Required.";
      if (v.recentIssues === "Yes" && !v.issueDetails?.trim()) {
        nextErrors.issueDetails = "Please list your recent medical/health issues.";
      }
    }

    if (s === 3) {
      if (!v.currentProvince?.trim()) nextErrors.currentProvince = "Required.";
      if (!v.currentCity?.trim()) nextErrors.currentCity = "Required.";
      if (!v.currentZip?.trim() || !ZIP_REGEX.test(v.currentZip.trim())) {
        nextErrors.currentZip = "4–6 digits only.";
      }
      if (!v.currentBarangay?.trim()) nextErrors.currentBarangay = "Required.";

      if (!sameAddress) {
        if (!v.permanentProvince?.trim()) nextErrors.permanentProvince = "Required.";
        if (!v.permanentCity?.trim()) nextErrors.permanentCity = "Required.";
        if (!v.permanentZip?.trim() || !ZIP_REGEX.test(v.permanentZip.trim())) {
          nextErrors.permanentZip = "4–6 digits only.";
        }
        if (!v.permanentBarangay?.trim()) nextErrors.permanentBarangay = "Required.";
      }

      if (!v.phonePrimary?.trim() || !isValidPhone(v.phonePrimary)) {
        nextErrors.phonePrimary = "Digits only (e.g. 09171234567).";
      }
      if (v.phoneSecondary?.trim() && !isValidPhone(v.phoneSecondary)) {
        nextErrors.phoneSecondary = "Digits only.";
      }
      if (!v.emailPrimary?.trim() || !isValidEmail(v.emailPrimary)) {
        nextErrors.emailPrimary = "Enter a valid email.";
      }
      if (v.emailSecondary?.trim() && !isValidEmail(v.emailSecondary)) {
        nextErrors.emailSecondary = "Enter a valid email.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  const isLastStep = step === TOTAL_STEPS - 1;
  const fieldProps = { values: displayValues, onChange: handleChange, errors };

  async function handleNext() {
    setBanner("");
    if (!validateStep(step)) {
      setBanner("Please complete the highlighted required fields before continuing.");
      return;
    }

    if (!isLastStep) {
      setStep(step + 1);
      window.scrollTo(0, 0);
      return;
    }

    if (!user) {
      navigate("/login", { state: { from: "/profile-setup" } });
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put("/profile", {
        ...displayValues,
        accountType,
        sameAddress,
      });
      setUser(data.user);
      navigate("/profile", { replace: true });
    } catch (err) {
      setErrors(getApiFieldErrors(err));
      setBanner(getApiError(err, "Could not save your profile. Please check your entries."));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Layout>
        <p className="page-subtitle">Loading your profile...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="page-title">Let&apos;s set-up your <span className="text-red">profile</span></h1>
      <p className="page-subtitle">Provide the necessary data to continue using Fluidly. Fields marked * are required.</p>

      <Stepper total={TOTAL_STEPS} current={step} />

      <form onSubmit={(e) => e.preventDefault()} noValidate>
        {step === 0 && <AccountTypeStep accountType={accountType} onChange={setAccountType} />}
        {step === 1 && <PersonalDetails {...fieldProps} />}
        {step === 2 && <HealthDetails {...fieldProps} isDonor={accountType === "donor"} />}
        {step === 3 && (
          <ContactDetails
            {...fieldProps}
            sameAddress={sameAddress}
            onSameAddressChange={setSameAddress}
          />
        )}

        {banner && <p className="form-message" role="alert" style={{ marginTop: 12 }}>{banner}</p>}

        <div className="step-actions">
          {step > 0 && (
            <button
              className="btn btn-grey"
              type="button"
              onClick={() => {
                setErrors({});
                setBanner("");
                setStep(step - 1);
              }}
            >
              Back
            </button>
          )}
          <button className="btn btn-primary" type="button" onClick={handleNext} disabled={saving}>
            {saving ? "Saving..." : isLastStep ? "Save Profile" : "Next"}
          </button>
        </div>
      </form>
    </Layout>
  );
}
