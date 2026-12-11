const ApiError = require('../../utils/ApiError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{8,15}$/;

function validateAnswers(fields, input = {}) {
  const errors = [];
  const answers = {};

  for (const field of fields) {
    const raw = input[field.key]; // unknown keys in `input` are ignored
    const empty = raw === undefined || raw === null || raw === ''
      || (Array.isArray(raw) && raw.length === 0);

    if (empty) {
      if (field.required) errors.push({ field: field.key, message: `${field.label} is required` });
      continue;
    }

    const fail = (message) => errors.push({ field: field.key, message });
    const rules = field.validation || {};
    let value;

    switch (field.type) {
      case 'short_text':
      case 'long_text':
        value = String(raw).trim();
        if (rules.minLength != null && value.length < rules.minLength) fail(`Must be at least ${rules.minLength} characters`);
        if (rules.maxLength != null && value.length > rules.maxLength) fail(`Must be at most ${rules.maxLength} characters`);
        break;

      case 'email':
        value = String(raw).trim().toLowerCase();
        if (!EMAIL_RE.test(value)) fail('Enter a valid email address');
        break;

      case 'phone':
        value = String(raw).trim();
        if (!PHONE_RE.test(value)) fail('Enter a valid phone number');
        break;

      case 'number':
        value = Number(raw);
        if (Number.isNaN(value)) { fail('Must be a number'); break; }
        if (rules.min != null && value < rules.min) fail(`Must be at least ${rules.min}`);
        if (rules.max != null && value > rules.max) fail(`Must be at most ${rules.max}`);
        break;

      case 'date':
        value = String(raw);
        if (Number.isNaN(Date.parse(value))) fail('Enter a valid date');
        break;

      case 'dropdown':
      case 'radio':
        value = String(raw);
        if (!field.options.includes(value)) fail('Choose a valid option');
        break;

      case 'checkbox':
        value = Array.isArray(raw) ? raw.map(String) : [String(raw)];
        if (!value.every((v) => field.options.includes(v))) fail('Choose valid options');
        break;
    }

    answers[field.key] = value;
  }

  if (errors.length) throw new ApiError(400, 'Please fix the highlighted fields', errors);
  return answers;
}

// Pulls name, email and phone out of the answers for indexed columns
function extractContact(fields, answers) {
  const valueOfType = (type) => {
    const field = fields.find((f) => f.type === type);
    return field ? answers[field.key] || '' : '';
  };

  return {
    name: answers.full_name || answers.name || '',
    email: valueOfType('email'),
    phone: valueOfType('phone'),
  };
}

module.exports = { validateAnswers, extractContact };
