import { FIELD_TYPES, OPTION_TYPES, TEXT_TYPES } from '../../lib/forms';
import { inputClass } from '../../lib/ui';
import FormField from '../FormField';

// Empty input means "no rule", so return undefined instead of NaN
const toNumberOrUndefined = (value) => (value === '' ? undefined : Number(value));

export default function FieldEditor({ field, locked, open, onToggle, onChange, onMove, onRemove, isFirst, isLast }) {
  const typeLabel = FIELD_TYPES.find((t) => t.value === field.type)?.label;
  const setValidation = (patch) => onChange({ validation: { ...field.validation, ...patch } });

  return (
    <li className="rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center gap-2 p-3">
        <button type="button" onClick={onToggle} className="min-w-0 flex-1 text-left">
          <span className="block truncate font-medium text-gray-900">{field.label || 'Untitled field'}</span>
          <span className="text-xs text-gray-500">
            {typeLabel} · {field.required ? 'required' : 'optional'}
          </span>
        </button>
        <button type="button" onClick={() => onMove(-1)} disabled={isFirst} className="px-1 text-gray-500 disabled:opacity-30" aria-label="Move up">↑</button>
        <button type="button" onClick={() => onMove(1)} disabled={isLast} className="px-1 text-gray-500 disabled:opacity-30" aria-label="Move down">↓</button>
        <button type="button" onClick={onRemove} className="px-1 text-sm text-red-600">Remove</button>
      </div>

      {open && (
        <div className="space-y-4 border-t border-gray-200 p-4">
          <FormField label="Label">
            <input className={inputClass} value={field.label} onChange={(e) => onChange({ label: e.target.value })} />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Field type" hint={locked ? 'Locked because this field has been saved.' : undefined}>
              <select className={inputClass} disabled={locked} value={field.type} onChange={(e) => onChange({ type: e.target.value })}>
                {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </FormField>

            <FormField label="Field key" hint={locked ? 'Locked after the first save.' : 'Used in exports. Letters, numbers and underscores.'}>
              <input
                className={inputClass}
                disabled={locked}
                value={field.key}
                onChange={(e) => onChange({ key: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
              />
            </FormField>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={field.required} onChange={(e) => onChange({ required: e.target.checked })} />
            Required
          </label>

          {(TEXT_TYPES.includes(field.type) || field.type === 'number') && (
            <FormField label="Placeholder">
              <input className={inputClass} maxLength={120} value={field.placeholder}
                onChange={(e) => onChange({ placeholder: e.target.value })} />
            </FormField>
          )}

          {OPTION_TYPES.includes(field.type) && (
            <FormField label="Options" hint="One option per line.">
              {/* Options are stored with blank lines kept, so pressing Enter works. Blanks are removed on save. */}
              <textarea
                rows={4}
                className={inputClass}
                value={field.options.join('\n')}
                onChange={(e) => onChange({ options: e.target.value.split('\n') })}
              />
            </FormField>
          )}

          {TEXT_TYPES.includes(field.type) && (
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Minimum length">
                <input type="number" min="0" className={inputClass} value={field.validation.minLength ?? ''}
                  onChange={(e) => setValidation({ minLength: toNumberOrUndefined(e.target.value) })} />
              </FormField>
              <FormField label="Maximum length">
                <input type="number" min="0" className={inputClass} value={field.validation.maxLength ?? ''}
                  onChange={(e) => setValidation({ maxLength: toNumberOrUndefined(e.target.value) })} />
              </FormField>
            </div>
          )}

          {field.type === 'number' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Minimum value">
                <input type="number" className={inputClass} value={field.validation.min ?? ''}
                  onChange={(e) => setValidation({ min: toNumberOrUndefined(e.target.value) })} />
              </FormField>
              <FormField label="Maximum value">
                <input type="number" className={inputClass} value={field.validation.max ?? ''}
                  onChange={(e) => setValidation({ max: toNumberOrUndefined(e.target.value) })} />
              </FormField>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
