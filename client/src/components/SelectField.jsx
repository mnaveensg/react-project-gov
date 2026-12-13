import { useId } from 'react';

// Same idea as TextField but for dropdowns. `options` = [{ value, label }]
// `hint` is optional extra content under the dropdown (we use it for "No existing teachers. Add a teacher").
// With no options the dropdown is disabled because there is nothing to pick.
export default function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  placeholder = 'Select...',
  error,
  hint,
  required = false,
  ...selectProps
}) {
  const selectId = useId();
  const errorId = `${selectId}-error`;

  return (
    <div className="field">
      <label htmlFor={selectId} className="field__label">
        {label}
        {required && <span className="field__required" aria-hidden="true"> *</span>}
      </label>
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        aria-required={required}
        disabled={options.length === 0}
        className={`field__control ${error ? 'field__control--invalid' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...selectProps}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <p className="field__hint">{hint}</p>}
      {error && (
        <p id={errorId} className="field__error">
          {error}
        </p>
      )}
    </div>
  );
}
