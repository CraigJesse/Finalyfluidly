/** Step 1 of profile set-up: "As Donor" / "As Patient/Requester". */
export default function AccountTypeStep({ accountType, onChange }) {
  return (
    <section className="form-section">
      <h2 className="section-title">Type of Account</h2>
      <p className="section-hint">What kind of Account do you want to set up for?</p>
      <div className="toggle-group">
        <button
          className={"toggle-btn" + (accountType === "donor" ? " selected" : "")}
          type="button"
          onClick={() => onChange("donor")}
        >
          As Donor
        </button>
        <button
          className={"toggle-btn" + (accountType === "patient" ? " selected" : "")}
          type="button"
          onClick={() => onChange("patient")}
        >
          As Patient/Requester
        </button>
      </div>
    </section>
  );
}
