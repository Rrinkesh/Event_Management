import { inputClass } from '../../lib/ui';

const INPUT_TYPES = {
  short_text: 'text',
  email: 'email',
  phone: 'tel',
  number: 'number',
  date: 'date',
};

export default function FormRenderer({ fields, values, errors = {}, onChange }) {
  return (
    <div className="space-y-5">
      {fields.map((field) => (
        <FieldInput
          key={field.key}
          field={field}
          value={values[field.key]}
          error={errors[field.key]}
          onChange={(value) => onChange(field.key, value)}
        />
      ))}
    </div>
  );
}

function FieldInput({ field, value, error, onChange }) {
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-gray-700">
        {field.label}
        {field.required && <span className="text-red-500"> *</span>}
      </span>

      {renderControl(field, value, onChange)}

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function renderControl(field, value, onChange) {
  switch (field.type) {
    case 'long_text':
      return (
        <textarea rows={4} className={inputClass} placeholder={field.placeholder}
          value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      );

    case 'dropdown':
      return (
        <select className={inputClass} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select an option</option>
          {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      );

    case 'radio':
      return (
        <div className="space-y-2">
          {field.options.map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <input type="radio" name={field.key} value={option} checked={value === option} onChange={() => onChange(option)} />
              {option}
            </label>
          ))}
        </div>
      );

    case 'checkbox': {
      const selected = Array.isArray(value) ? value : [];
      const toggle = (option) =>
        onChange(selected.includes(option) ? selected.filter((v) => v !== option) : [...selected, option]);

      return (
        <div className="space-y-2">
          {field.options.map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} />
              {option}
            </label>
          ))}
        </div>
      );
    }

    default:
      return (
        <input
          type={INPUT_TYPES[field.type] || 'text'}
          className={inputClass}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}
