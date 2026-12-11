export const FIELD_TYPES = [
  { value: 'short_text', label: 'Short text' },
  { value: 'long_text', label: 'Long text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'radio', label: 'Radio buttons' },
  { value: 'checkbox', label: 'Checkboxes' },
  { value: 'date', label: 'Date' },
];

export const OPTION_TYPES = ['dropdown', 'radio', 'checkbox'];
export const TEXT_TYPES = ['short_text', 'long_text', 'email', 'phone'];

// Common fields from the assignment, one click each
export const PRESET_FIELDS = [
  { label: 'College / University', type: 'short_text' },
  { label: 'Course / Branch', type: 'short_text' },
  { label: 'Year of study', type: 'dropdown', options: ['1st year', '2nd year', '3rd year', '4th year', 'Postgraduate'] },
  { label: 'Company', type: 'short_text' },
  { label: 'Designation', type: 'short_text' },
  { label: 'Age', type: 'number', validation: { min: 10, max: 100 } },
  { label: 'Gender', type: 'radio', options: ['Male', 'Female', 'Other', 'Prefer not to say'] },
  { label: 'Address', type: 'long_text' },
];

// Must match the backend's key rule in form.schema.js
const KEY_RE = /^[a-z][a-z0-9_]{1,40}$/;

export function slugifyKey(label) {
  let key = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  if (!/^[a-z]/.test(key)) key = `f_${key}`;
  return key.slice(0, 40) || 'field';
}

export function uniqueKey(base, takenKeys) {
  let key = base;
  let n = 2;
  while (takenKeys.includes(key)) {
    key = `${base.slice(0, 36)}_${n}`;
    n += 1;
  }
  return key;
}

export function createField({ label, type, options = [], validation = {} }, takenKeys) {
  return {
    key: uniqueKey(slugifyKey(label), takenKeys),
    label,
    type,
    required: false,
    placeholder: '',
    options,
    validation,
  };
}

export function normalizeFormField(field) {
  return {
    key: field.key,
    label: field.label,
    type: field.type,
    required: Boolean(field.required),
    placeholder: field.placeholder || '',
    options: field.options || [],
    validation: field.validation || {},
  };
}

// Drops empty or NaN rules so the backend doesn't reject them
function cleanValidation(validation = {}) {
  return Object.fromEntries(
    Object.entries(validation).filter(
      ([, value]) => value !== undefined && value !== null && value !== '' && !Number.isNaN(value)
    )
  );
}

// Returns a list of human-readable problems. Empty list means the form can be saved.
export function validateFields(fields) {
  const problems = [];
  if (fields.length === 0) problems.push('Add at least one field.');
  if (!fields.some((f) => f.type === 'email')) problems.push('The form must include an email field.');

  const keys = fields.map((f) => f.key);
  fields.forEach((f) => {
    const name = f.label.trim() || f.key;
    if (!f.label.trim()) problems.push('Every field needs a label.');
    if (!KEY_RE.test(f.key)) {
      problems.push(`"${name}": the key must start with a letter and use only lowercase letters, numbers and underscores.`);
    }
    if (keys.filter((k) => k === f.key).length > 1) problems.push(`The key "${f.key}" is used more than once.`);
    if (OPTION_TYPES.includes(f.type) && f.options.filter((o) => o.trim()).length === 0) {
      problems.push(`"${name}" needs at least one option.`);
    }
  });

  return [...new Set(problems)];
}

// Shapes fields for the API. Blank options are removed, and validation rules
// only survive for the field types that use them.
export function toPayload(fields) {
  return {
    fields: fields.map((f) => ({
      key: f.key,
      label: f.label.trim(),
      type: f.type,
      required: f.required,
      placeholder: f.placeholder.trim(),
      options: OPTION_TYPES.includes(f.type) ? f.options.map((o) => o.trim()).filter(Boolean) : [],
      validation: TEXT_TYPES.includes(f.type) || f.type === 'number' ? cleanValidation(f.validation) : {},
    })),
  };
}
