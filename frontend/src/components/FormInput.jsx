/**
 * One labelled profile field (text input, select, or — on the profile
 * page — a plain disabled input).
 *
 * Props: label, name, type, options, values, onChange(name, value),
 *        readOnly (view mode), readonlyInput (always read-only, e.g. BMI),
 *        disabled, full (span the whole grid row)
 */
export default function FormInput({
  label, name, type = "text", options, values, onChange,
  readOnly, readonlyInput, disabled, full, ...rest
}) {
  const value = values[name] ?? "";
  const className = "input-group" + (full ? " col-full" : "");

  if (readOnly) {
    return (
      <div className={className}>
        <label>{label}</label>
        <input value={value} disabled readOnly />
      </div>
    );
  }

  return (
    <div className={className}>
      <label htmlFor={name}>{label}</label>
      {options ? (
        <select
          id={name}
          name={name}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(name, e.target.value)}
        >
          <option value=""></option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
      ) : (
        <input
          id={name}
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
