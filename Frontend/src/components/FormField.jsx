const FormField = ({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  options = [], // for select fields
  rows = 3, // for textarea
  ...props
}) => {
  const renderInput = () => {
    switch (type) {
      case "textarea":
        return (
          <textarea
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            rows={rows}
            className={`form-textarea ${error ? "error" : ""}`}
            {...props}
          />
        );

      case "select":
        return (
          <select
            name={name}
            value={value}
            onChange={onChange}
            required={required}
            className={`form-select ${error ? "error" : ""}`}
            {...props}
          >
            <option value="">{placeholder || "Select an option"}</option>
            {options.map((option, index) => (
              <option key={index} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      default:
        return (
          <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            className={`form-input ${error ? "error" : ""}`}
            {...props}
          />
        );
    }
  };

  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      {renderInput()}
      {error && <span className="form-error">{error}</span>}

      <style>{`
        .required {
          color: var(--error);
          margin-left: var(--space-1);
        }

        .form-input.error,
        .form-select.error,
        .form-textarea.error {
          border-color: var(--error);
        }

        .form-error {
          display: block;
          margin-top: var(--space-1);
          font-size: 0.75rem;
          color: var(--error);
        }
      `}</style>
    </div>
  );
};

export default FormField;
