import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { buttonPrimary, buttonSecondary, inputClass } from '../../lib/ui';
import { moveItem } from '../../lib/list';
import useEvent from '../../lib/useEvent';
import {
  FIELD_TYPES,
  PRESET_FIELDS,
  createField,
  normalizeFormField,
  toPayload,
  validateFields,
} from '../../lib/forms';
import FieldEditor from '../../components/forms/FieldEditor';
import FormRenderer from '../../components/forms/FormRenderer';

export default function FormBuilder() {
  const { id } = useParams();
  const { event, error: loadError, loading } = useEvent(id);

  const [fields, setFields] = useState(null);
  const [lockedKeys, setLockedKeys] = useState([]); // fields saved before, so their key and type can't change
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [problems, setProblems] = useState([]);
  const [openIndex, setOpenIndex] = useState(null);
  const [previewValues, setPreviewValues] = useState({});
  const [newLabel, setNewLabel] = useState('');
  const [newType, setNewType] = useState('short_text');

  // Load the saved fields once, sorted by their saved order
  useEffect(() => {
    if (event && !fields) {
      const loaded = [...event.formFields]
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map(normalizeFormField);
      setFields(loaded);
      setLockedKeys(loaded.map((f) => f.key));
    }
  }, [event, fields]);

  if (loadError) return <p className="rounded bg-red-50 p-4 text-red-600">{loadError}</p>;
  if (loading || !fields) return <p className="text-gray-500">Loading form builder...</p>;

  const takenKeys = fields.map((f) => f.key);

  function updateFields(next) {
    setFields(next);
    setDirty(true);
    setProblems([]);
  }

  function addField(config) {
    updateFields([...fields, createField(config, takenKeys)]);
    setOpenIndex(fields.length);
  }

  function updateField(index, patch) {
    updateFields(fields.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  }

  function removeField(index) {
    const target = fields[index];
    const emailCount = fields.filter((f) => f.type === 'email').length;

    if (target.type === 'email' && emailCount === 1) {
      setSaveError('A form must keep one email field.');
      return;
    }
    setSaveError('');
    updateFields(fields.filter((_, i) => i !== index));
    setOpenIndex(null);
  }

  function moveField(index, direction) {
    updateFields(moveItem(fields, index, direction));
    setOpenIndex(null);
  }

  async function save() {
    const found = validateFields(fields);
    setProblems(found);
    if (found.length) return;

    setSaving(true);
    setSaveError('');
    try {
      const { data } = await api.put(`/events/${id}/form`, toPayload(fields));
      const saved = data.data.map(normalizeFormField);
      setFields(saved);
      setLockedKeys(saved.map((f) => f.key));
      setDirty(false);
    } catch (err) {
      const details = err.response?.data?.details;
      setSaveError(
        details?.length
          ? details.map((d) => `${d.field}: ${d.message}`).join(' · ')
          : getErrorMessage(err)
      );
    } finally {
      setSaving(false);
    }
  }

  const presetAdded = (label) => fields.some((f) => f.label === label);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to={`/events/${id}`} className="text-sm text-indigo-600">← Back to event</Link>
          <h1 className="text-2xl font-bold text-gray-900">Registration form</h1>
          <p className="text-sm text-gray-500">
            {dirty ? 'Unsaved changes' : 'Participants see these fields on the public page.'}
          </p>
        </div>
        <button onClick={save} disabled={saving || !dirty} className={buttonPrimary}>
          {saving ? 'Saving...' : 'Save form'}
        </button>
      </div>

      {saveError && <p className="rounded bg-red-50 p-3 text-sm text-red-600">{saveError}</p>}
      {problems.length > 0 && (
        <div className="rounded bg-red-50 p-3 text-sm text-red-600">
          <p className="font-medium">Fix these before saving:</p>
          <ul className="mt-1 list-disc pl-5">
            {problems.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h3 className="mb-3 font-semibold text-gray-900">Add common fields</h3>
            <div className="flex flex-wrap gap-2">
              {PRESET_FIELDS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  disabled={presetAdded(preset.label)}
                  onClick={() => addField(preset)}
                  className="rounded-full border px-3 py-1 text-sm hover:bg-gray-50 disabled:opacity-40"
                >
                  + {preset.label}
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                className={inputClass}
                placeholder="Custom field label"
                value={newLabel}
                maxLength={120}
                onChange={(e) => setNewLabel(e.target.value)}
              />
              <select className="rounded-lg border border-gray-300 px-3 py-2" value={newType} onChange={(e) => setNewType(e.target.value)}>
                {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
              <button
                type="button"
                disabled={!newLabel.trim()}
                onClick={() => {
                  addField({ label: newLabel.trim(), type: newType, options: [] });
                  setNewLabel('');
                }}
                className={buttonSecondary}
              >
                Add
              </button>
            </div>
          </div>

          <ul className="space-y-3">
            {fields.map((field, index) => (
              <FieldEditor
                key={`${field.key}-${index}`}
                field={field}
                locked={lockedKeys.includes(field.key)}
                open={openIndex === index}
                onToggle={() => setOpenIndex(openIndex === index ? null : index)}
                onChange={(patch) => updateField(index, patch)}
                onMove={(direction) => moveField(index, direction)}
                onRemove={() => removeField(index)}
                isFirst={index === 0}
                isLast={index === fields.length - 1}
              />
            ))}
          </ul>
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <p className="mb-2 text-sm font-medium text-gray-700">Participant view</p>
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <FormRenderer
              fields={fields}
              values={previewValues}
              onChange={(key, value) => setPreviewValues((prev) => ({ ...prev, [key]: value }))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
