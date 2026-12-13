import { useId } from 'react';

// Label + input + error message wired together for screen readers.
// Anything extra (type, maxLength, autoComplete...) is passed straight to <input>.
export default function TextField({ label, name, value, onChange, error, required = false, ...inputProps }) {
  const inputId = useId();
  const errorId = `${inputId}-error`;

  return (
    <div className="field">
      <label htmlFor={inputId} className="field__label">
        {label}
        {required && <span className="field__required" aria-hidden="true"> *</span>}
      </label>
      <input
        id={inputId}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        aria-required={required}
        className={`field__control ${error ? 'field__control--invalid' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="field__error">
          {error}
        </p>
      )}
    </div>
  );
}
