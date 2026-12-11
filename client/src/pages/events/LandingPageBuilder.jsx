import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { buttonPrimary, buttonSecondary } from '../../lib/ui';
import { moveItem } from '../../lib/list';
import { SECTION_META, createSection, normalizeLandingPage } from '../../lib/landing';
import useEvent from '../../lib/useEvent';
import BannerMedia from '../../components/BannerMedia';
import LandingPreview from '../../components/landing/LandingPreview';
import SectionEditor from '../../components/landing/SectionEditor';
import PageSettings from '../../components/landing/PageSettings';

export default function LandingPageBuilder() {
  const { id } = useParams();
  const { event, setEvent, error: loadError, loading } = useEvent(id);

  const [draft, setDraft] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [savedAt, setSavedAt] = useState(null);
  const [mobileView, setMobileView] = useState('edit');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Copy the server data into a local draft once it loads
  useEffect(() => {
    if (event && !draft) setDraft(normalizeLandingPage(event.landingPage));
  }, [event, draft]);

  // Warn before leaving the page with unsaved changes
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (loadError) return <p className="rounded bg-red-50 p-4 text-red-600">{loadError}</p>;
  if (loading || !draft) return <p className="text-gray-500">Loading builder...</p>;

  function updateDraft(patch) {
    setDraft((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  }

  async function save() {
    setSaving(true);
    setSaveError('');
    try {
      const payload = { ...draft, highlights: draft.highlights.map((h) => h.trim()).filter(Boolean) };
      const { data } = await api.put(`/events/${id}/landing-page`, payload);
      setDraft(normalizeLandingPage(data.data));
      setDirty(false);
      setSavedAt(new Date());
    } catch (err) {
      const details = err.response?.data?.details;
      setSaveError(
        details?.length
          ? details.map((d) => `${d.field || 'page'}: ${d.message}`).join(' · ')
          : getErrorMessage(err)
      );
    } finally {
      setSaving(false);
    }
  }

  async function uploadBanner(file) {
    setUploading(true);
    setUploadError('');
    try {
      const body = new FormData();
      body.append('banner', file);
      const { data } = await api.post(`/events/${id}/media`, body);
      setEvent((prev) => ({
        ...prev,
        bannerUrl: data.data.bannerUrl,
        bannerType: data.data.bannerType,
      }));
    } catch (err) {
      setUploadError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to={`/events/${id}`} className="text-sm text-indigo-600">← Back to event</Link>
          <h1 className="text-2xl font-bold text-gray-900">Landing page</h1>
          <p className="text-sm text-gray-500">
            {dirty ? 'Unsaved changes' : savedAt ? `Saved at ${savedAt.toLocaleTimeString('en-IN')}` : 'All changes saved'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-lg border lg:hidden">
            {['edit', 'preview'].map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setMobileView(view)}
                className={`px-3 py-2 text-sm capitalize ${mobileView === view ? 'bg-indigo-600 text-white' : 'bg-white'}`}
              >
                {view}
              </button>
            ))}
          </div>
          <button onClick={save} disabled={saving || !dirty} className={buttonPrimary}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>

      {saveError && <p className="rounded bg-red-50 p-3 text-sm text-red-600">{saveError}</p>}

      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
        {event.bannerUrl ? (
          <BannerMedia
            src={event.bannerUrl}
            type={event.bannerType}
            autoPlay={false}
            className="h-16 w-28 rounded object-cover"
          />
        ) : (
          <div className="h-16 w-28 rounded bg-gray-100" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-medium text-gray-900">Hero banner</p>
          <p className="text-sm text-gray-500">Any image or video format, max 50 MB. Banner changes save immediately.</p>
          {uploadError && <p className="mt-1 text-sm text-red-600">{uploadError}</p>}
        </div>
        <label className="cursor-pointer rounded-lg border px-4 py-2 text-sm hover:bg-gray-50">
          {uploading ? 'Uploading...' : 'Upload banner'}
          <input
            type="file"
            accept="image/*,video/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => e.target.files[0] && uploadBanner(e.target.files[0])}
          />
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`space-y-6 ${mobileView === 'preview' ? 'hidden lg:block' : ''}`}>
          <PageSettings draft={draft} updateDraft={updateDraft} />
          <SectionsPanel
            sections={draft.sections}
            onChange={(sections) => updateDraft({ sections })}
          />
        </div>

        <div className={`${mobileView === 'edit' ? 'hidden lg:block' : ''} lg:sticky lg:top-6 lg:self-start`}>
          <p className="mb-2 text-sm font-medium text-gray-700">Live preview</p>
          <div className="max-h-[80vh] overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-sm">
            <LandingPreview event={event} page={draft} />
          </div>
        </div>
      </div>
    </div>
  );
}

// Manages the ordered list of sections. Each section expands to show its editor.
function SectionsPanel({ sections, onChange }) {
  const [openIndex, setOpenIndex] = useState(null);
  const [newType, setNewType] = useState('');

  const available = Object.keys(SECTION_META).filter((type) => !sections.some((s) => s.type === type));

  function addSection() {
    if (!newType) return;
    onChange([...sections, createSection(newType)]);
    setOpenIndex(sections.length);
    setNewType('');
  }

  function updateSection(index, next) {
    onChange(sections.map((s, i) => (i === index ? next : s)));
  }

  function moveSection(index, direction) {
    onChange(moveItem(sections, index, direction));
    setOpenIndex((current) => (current === index ? index + direction : current));
  }

  function removeSection(index) {
    if (!window.confirm(`Remove "${sections[index].title}"? Its content will be lost.`)) return;
    onChange(sections.filter((_, i) => i !== index));
    setOpenIndex(null);
  }

  return (
    <div className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-gray-900">Sections</h3>

      {sections.length === 0 && <p className="text-sm text-gray-500">No sections yet. Add one below.</p>}

      <ul className="space-y-3">
        {sections.map((section, index) => {
          const open = openIndex === index;
          return (
            <li key={section.type} className="rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 p-3">
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? null : index)}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate font-medium text-gray-900">{section.title}</span>
                  <span className="text-xs text-gray-500">
                    {SECTION_META[section.type].label}{!section.isVisible && ' · hidden'}
                  </span>
                </button>

                <label className="flex items-center gap-1 text-xs text-gray-600">
                  <input
                    type="checkbox"
                    checked={section.isVisible}
                    onChange={(e) => updateSection(index, { ...section, isVisible: e.target.checked })}
                  />
                  Show
                </label>
                <button type="button" onClick={() => moveSection(index, -1)} disabled={index === 0}
                  className="px-1 text-gray-500 disabled:opacity-30" aria-label="Move up">↑</button>
                <button type="button" onClick={() => moveSection(index, 1)} disabled={index === sections.length - 1}
                  className="px-1 text-gray-500 disabled:opacity-30" aria-label="Move down">↓</button>
                <button type="button" onClick={() => removeSection(index)} className="px-1 text-sm text-red-600">
                  Remove
                </button>
              </div>

              {open && (
                <div className="border-t border-gray-200 p-4">
                  <SectionEditor section={section} onChange={(next) => updateSection(index, next)} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {available.length > 0 && (
        <div className="flex gap-2 pt-2">
          <select className="flex-1 rounded-lg border border-gray-300 px-3 py-2" value={newType} onChange={(e) => setNewType(e.target.value)}>
            <option value="">Choose a section to add</option>
            {available.map((type) => (
              <option key={type} value={type}>{SECTION_META[type].label}</option>
            ))}
          </select>
          <button type="button" onClick={addSection} disabled={!newType} className={buttonSecondary}>
            Add
          </button>
        </div>
      )}
    </div>
  );
}
