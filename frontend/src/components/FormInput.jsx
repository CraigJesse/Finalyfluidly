/**
 * One labelled profile field (text input, select, or — on the profile
 * page — a plain disabled input).
 */
export default function FormInput({
  label,
  name,
  type = "text",
  options,
  values,
  onChange,
  readOnly,
  readonlyInput,
  disabled,
  full,
  required = false,
  error = "",
  ...rest
}) {
  const value = values[name] ?? "";
  const className = "input-group" + (full ? " col-full" : "") + (error ? " has-error" : "");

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
      <label htmlFor={name}>
        {label}
        {required && <span className="req-mark" aria-hidden="true"> *</span>}
      </label>
      {options ? (
        <select
          id={name}
          name={name}
          value={value}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(name, e.target.value)}
        >
          <option value="">Select</option>
          {options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          disabled={disabled}
          readOnly={readonlyInput}
          required={required}
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(name, e.target.value)}
          {...rest}
        />
      )}
      {error && <span className="field-error" role="alert">{error}</span>}
    </div>
  );
}
