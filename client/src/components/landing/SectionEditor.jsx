import { inputClass, buttonSecondary } from '../../lib/ui';
import { moveItem } from '../../lib/list';
import FormField from '../FormField';

// Fields for each repeatable section type
const ITEM_FIELDS = {
  schedule: [
    { key: 'time', label: 'Time', placeholder: '10:00 AM' },
    { key: 'title', label: 'Session title' },
    { key: 'speaker', label: 'Speaker (optional)' },
  ],
  speakers: [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role and company' },
  ],
  sponsors: [
    { key: 'name', label: 'Sponsor name' },
    { key: 'url', label: 'Website (optional, starts with https://)' },
  ],
  faqs: [
    { key: 'question', label: 'Question' },
    { key: 'answer', label: 'Answer', multiline: true },
  ],
};

const blankItem = (type) => Object.fromEntries(ITEM_FIELDS[type].map((f) => [f.key, '']));

export default function SectionEditor({ section, onChange }) {
  const { type, content } = section;
  const set = (patch) => onChange({ ...section, ...patch });
  const setContent = (patch) => set({ content: { ...content, ...patch } });

  return (
    <div className="space-y-4">
      <FormField label="Section heading">
        <input
          className={inputClass}
          maxLength={120}
          value={section.title}
          onChange={(e) => set({ title: e.target.value })}
        />
      </FormField>

      {type === 'about' && (
        <FormField label="Description">
          <textarea rows={6} className={inputClass} value={content.text} onChange={(e) => setContent({ text: e.target.value })} />
        </FormField>
      )}

      {type === 'venue' && (
        <>
          <FormField label="Address" hint="Leave empty to use the venue address from event details.">
            <textarea rows={2} className={inputClass} value={content.address} onChange={(e) => setContent({ address: e.target.value })} />
          </FormField>
          <FormField label="Map link (optional)" hint="A Google Maps link works well.">
            <input className={inputClass} value={content.mapUrl} onChange={(e) => setContent({ mapUrl: e.target.value })} />
          </FormField>
        </>
      )}

      {type === 'contact' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Email">
            <input type="email" className={inputClass} value={content.email} onChange={(e) => setContent({ email: e.target.value })} />
          </FormField>
          <FormField label="Phone">
            <input className={inputClass} value={content.phone} onChange={(e) => setContent({ phone: e.target.value })} />
          </FormField>
          <FormField label="Website (optional)">
            <input className={inputClass} value={content.website} onChange={(e) => setContent({ website: e.target.value })} placeholder="https://..." />
          </FormField>
        </div>
      )}

      {ITEM_FIELDS[type] && (
        <ItemListEditor type={type} items={content.items} onChange={(items) => setContent({ items })} />
      )}
    </div>
  );
}

function ItemListEditor({ type, items, onChange }) {
  const fields = ITEM_FIELDS[type];

  const updateItem = (index, key, value) =>
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="space-y-3 rounded-lg border border-gray-200 p-3">
          {fields.map((field) => (
            <FormField key={field.key} label={field.label}>
              {field.multiline ? (
                <textarea
                  rows={2}
                  className={inputClass}
                  value={item[field.key]}
                  onChange={(e) => updateItem(index, field.key, e.target.value)}
                />
              ) : (
                <input
                  className={inputClass}
                  placeholder={field.placeholder}
                  value={item[field.key]}
                  onChange={(e) => updateItem(index, field.key, e.target.value)}
                />
              )}
            </FormField>
          ))}

          <div className="flex gap-2 text-sm">
            <button type="button" onClick={() => onChange(moveItem(items, index, -1))} disabled={index === 0} className="rounded border px-2 py-1 disabled:opacity-30">Up</button>
            <button type="button" onClick={() => onChange(moveItem(items, index, 1))} disabled={index === items.length - 1} className="rounded border px-2 py-1 disabled:opacity-30">Down</button>
            <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} className="ml-auto rounded px-2 py-1 text-red-600 hover:bg-red-50">Remove</button>
          </div>
        </div>
      ))}

      <button type="button" onClick={() => onChange([...items, blankItem(type)])} className={buttonSecondary}>
        + Add item
      </button>
    </div>
  );
}
