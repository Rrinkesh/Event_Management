const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{8,15}$/;

const isEmpty = (value) =>
  value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);

// Returns { fieldKey: message }. An empty object means the form is valid.
export function validateRegistration(fields, values) {
  const errors = {};

  fields.forEach((field) => {
    const raw = values[field.key];
    const rules = field.validation || {};

    if (isEmpty(raw)) {
      if (field.required) errors[field.key] = `${field.label} is required`;
      return;
    }

    switch (field.type) {
      case 'short_text':
      case 'long_text': {
        const length = String(raw).trim().length;
        if (rules.minLength != null && length < rules.minLength) errors[field.key] = `Must be at least ${rules.minLength} characters`;
        else if (rules.maxLength != null && length > rules.maxLength) errors[field.key] = `Must be at most ${rules.maxLength} characters`;
        break;
      }
      case 'email':
        if (!EMAIL_RE.test(String(raw).trim())) errors[field.key] = 'Enter a valid email address';
        break;
      case 'phone':
        if (!PHONE_RE.test(String(raw).trim())) errors[field.key] = 'Enter a valid phone number';
        break;
      case 'number': {
        const value = Number(raw);
        if (Number.isNaN(value)) errors[field.key] = 'Must be a number';
        else if (rules.min != null && value < rules.min) errors[field.key] = `Must be at least ${rules.min}`;
        else if (rules.max != null && value > rules.max) errors[field.key] = `Must be at most ${rules.max}`;
        break;
      }
      case 'date':
        if (Number.isNaN(Date.parse(raw))) errors[field.key] = 'Enter a valid date';
        break;
      default:
        break;
    }
  });

  return errors;
}
