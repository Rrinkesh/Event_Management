import { FONTS } from '../../lib/landing';
import { buttonSecondary, inputClass } from '../../lib/ui';
import FormField from '../FormField';

const TEMPLATES = [
  { value: 'classic', label: 'Classic', description: 'Full-width banner with centered text.' },
  { value: 'modern', label: 'Modern', description: 'Text and image side by side.' },
];

const MAX_HIGHLIGHTS = 10;

export default function PageSettings({ draft, updateDraft }) {
  const setTheme = (patch) => updateDraft({ theme: { ...draft.theme, ...patch } });

  const setHighlight = (index, value) =>
    updateDraft({ highlights: draft.highlights.map((h, i) => (i === index ? value : h)) });
  const removeHighlight = (index) =>
    updateDraft({ highlights: draft.highlights.filter((_, i) => i !== index) });
  const addHighlight = () => updateDraft({ highlights: [...draft.highlights, ''] });

  return (
    <div className="space-y-6 rounded-xl bg-white p-5 shadow-sm">
      <section className="space-y-3">
        <h3 className="font-semibold text-gray-900">Layout</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => updateDraft({ template: t.value })}
              className={`rounded-lg border p-3 text-left ${
                draft.template === t.value ? 'border-indigo-600 ring-1 ring-indigo-600' : 'border-gray-300'
              }`}
            >
              <span className="block font-medium">{t.label}</span>
              <span className="text-xs text-gray-500">{t.description}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="font-semibold text-gray-900">Headline</h3>
        <FormField label="Headline" hint="Leave empty to use the event name.">
          <input className={inputClass} maxLength={150} value={draft.headline} onChange={(e) => updateDraft({ headline: e.target.value })} />
        </FormField>
        <FormField label="Subheadline">
          <input className={inputClass} maxLength={250} value={draft.subheadline} onChange={(e) => updateDraft({ subheadline: e.target.value })} />
        </FormField>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Highlights</h3>
          <span className="text-xs text-gray-500">{draft.highlights.length} / {MAX_HIGHLIGHTS}</span>
        </div>
        {draft.highlights.map((item, index) => (
          <div key={index} className="flex gap-2">
            <input className={inputClass} maxLength={200} value={item} placeholder="e.g. Free lunch included"
              onChange={(e) => setHighlight(index, e.target.value)} />
            <button type="button" onClick={() => removeHighlight(index)} className="px-2 text-red-600">Remove</button>
          </div>
        ))}
        <button type="button" onClick={addHighlight} disabled={draft.highlights.length >= MAX_HIGHLIGHTS} className={buttonSecondary}>
          + Add highlight
        </button>
      </section>

      <section className="space-y-4">
        <h3 className="font-semibold text-gray-900">Appearance</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Primary color">
            <input type="color" className="h-10 w-full cursor-pointer rounded border" value={draft.theme.primaryColor}
              onChange={(e) => setTheme({ primaryColor: e.target.value })} />
          </FormField>
          <FormField label="Background">
            <input type="color" className="h-10 w-full cursor-pointer rounded border" value={draft.theme.backgroundColor}
              onChange={(e) => setTheme({ backgroundColor: e.target.value })} />
          </FormField>
          <FormField label="Font">
            <select className={inputClass} value={draft.theme.fontFamily} onChange={(e) => setTheme({ fontFamily: e.target.value })}>
              {FONTS.map((font) => <option key={font}>{font}</option>)}
            </select>
          </FormField>
        </div>
      </section>
    </div>
  );
}
