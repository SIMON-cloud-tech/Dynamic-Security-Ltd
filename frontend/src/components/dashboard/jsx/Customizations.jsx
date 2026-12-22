import { useEffect, useState } from 'react';
import {
  useCustomization,
  DEFAULT_CUSTOMIZATION,
} from '../../../context/CustomizationContext';
import '../css/Customizations.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const slugify = (str = '') =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const mergeWithDefaults = (data = {}) => ({
  ...DEFAULT_CUSTOMIZATION,
  ...data,
  brand: { ...DEFAULT_CUSTOMIZATION.brand, ...(data.brand || {}) },
  contact: {
    ...DEFAULT_CUSTOMIZATION.contact,
    ...(data.contact || {}),
    workingHours:
      Array.isArray(data.contact?.workingHours) && data.contact.workingHours.length
        ? data.contact.workingHours
        : DEFAULT_CUSTOMIZATION.contact.workingHours,
  },
  navbar: {
    ...DEFAULT_CUSTOMIZATION.navbar,
    ...(data.navbar || {}),
    dropdownItems:
      Array.isArray(data.navbar?.dropdownItems) && data.navbar.dropdownItems.length
        ? data.navbar.dropdownItems
        : DEFAULT_CUSTOMIZATION.navbar.dropdownItems,
  },
  hero: { ...DEFAULT_CUSTOMIZATION.hero, ...(data.hero || {}) },
  story: {
    ...DEFAULT_CUSTOMIZATION.story,
    ...(data.story || {}),
    paragraphs: Array.isArray(data.story?.paragraphs)
      ? data.story.paragraphs
      : DEFAULT_CUSTOMIZATION.story.paragraphs,
    coreValues: Array.isArray(data.story?.coreValues)
      ? data.story.coreValues
      : DEFAULT_CUSTOMIZATION.story.coreValues,
  },
  whyChooseUs: {
    ...DEFAULT_CUSTOMIZATION.whyChooseUs,
    ...(data.whyChooseUs || {}),
    cards:
      Array.isArray(data.whyChooseUs?.cards) && data.whyChooseUs.cards.length
        ? data.whyChooseUs.cards
        : DEFAULT_CUSTOMIZATION.whyChooseUs.cards,
  },
  services: Array.isArray(data.services) ? data.services : [],
  contactPage: { ...DEFAULT_CUSTOMIZATION.contactPage, ...(data.contactPage || {}) },
});

export default function Customizations({ user }) {
  const { refreshConfig } = useCustomization();
  const [form, setForm] = useState(() => mergeWithDefaults());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const isAuthorized = !user || !user.role || ['admin', 'superadmin'].includes(String(user.role).toLowerCase());

  const fetchConfig = async () => {
    setLoading(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await fetch(`${API_BASE}/config`, { credentials: 'include' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setForm(mergeWithDefaults(data));
    } catch (err) {
      setStatus({ type: 'error', message: `Failed to load config: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const setSectionField = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const updateService = (index, field, value) => {
    setForm((prev) => {
      const next = [...prev.services];
      const current = { ...next[index], [field]: value };
      if (field === 'name' && !current.slug) {
        current.slug = slugify(value);
      }
      next[index] = current;
      return { ...prev, services: next };
    });
  };

  const addService = () => {
    setForm((prev) => ({
      ...prev,
      services: [
        ...prev.services,
        { name: '', slug: '', categoryGroup: 'Solutions', shortDescription: '' },
      ],
    }));
  };

  const removeService = (index) => {
    setForm((prev) => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index),
    }));
  };

  const syncNavbarFromServices = () => {
    const items = form.services
      .filter((s) => s.name?.trim())
      .map((s) => ({
        label: s.name.trim(),
        path: `/collections/${slugify(s.slug || s.name)}`,
      }));
    setSectionField('navbar', 'dropdownItems', items);
    setStatus({ type: 'info', message: 'Navbar dropdown synced from services (click Save to persist).' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isAuthorized) {
      setStatus({ type: 'error', message: 'Your account does not have permission to edit site customizations.' });
      return;
    }

    setSaving(true);
    setStatus({ type: '', message: '' });

    const payload = {
      brand: form.brand,
      contact: form.contact,
      navbar: form.navbar,
      hero: form.hero,
      story: {
        ...form.story,
        paragraphs:
          typeof form.story.paragraphs === 'string'
            ? form.story.paragraphs.split('\n').map((p) => p.trim()).filter(Boolean)
            : form.story.paragraphs,
        coreValues:
          typeof form.story.coreValues === 'string'
            ? form.story.coreValues.split(',').map((v) => v.trim()).filter(Boolean)
            : form.story.coreValues,
      },
      whyChooseUs: form.whyChooseUs,
      services: form.services.map((s) => ({
        ...s,
        slug: slugify(s.slug || s.name),
      })),
      contactPage: form.contactPage,
    };

    try {
      const res = await fetch(`${API_BASE}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401 || res.status === 403) {
        throw new Error(data.message || 'Session expired or unauthorized');
      }
      if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);

      setForm(mergeWithDefaults(data));
      await refreshConfig();
      setStatus({ type: 'success', message: 'Site customizations saved and published.' });
    } catch (err) {
      setStatus({ type: 'error', message: `Save failed: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!isAuthorized) return;
    if (!window.confirm('Reset all site customizations back to defaults?')) return;
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await fetch(`${API_BASE}/config/reset`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.status === 401 || res.status === 403) {
        throw new Error(data.message || 'Session expired or unauthorized');
      }
      if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);

      setForm(mergeWithDefaults(data));
      await refreshConfig();
      setStatus({ type: 'success', message: 'Reset to default Dynamic Shield configuration.' });
    } catch (err) {
      setStatus({ type: 'error', message: `Reset failed: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading customizations...</p>;

  return (
    <form onSubmit={handleSave} className="customizations-form">
      <div className="customizations-header">
        <h2>Site Customizations</h2>
        <div className="customizations-actions">
          <button type="button" onClick={fetchConfig} disabled={saving}>Reload</button>
          <button type="button" onClick={handleReset} disabled={saving || !isAuthorized}>Reset Defaults</button>
          <button type="submit" disabled={saving || !isAuthorized}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {!isAuthorized && (
        <p className="status-banner status-error">
          Admin permissions are required to update site customizations.
        </p>
      )}

      {status.message && (
        <p className={`status-banner status-${status.type}`}>{status.message}</p>
      )}

      <fieldset disabled={!isAuthorized || saving}>
        <legend>Brand & Navbar</legend>
        <label>
          Company Name
          <input
            value={form.brand.name}
            onChange={(e) => setSectionField('brand', 'name', e.target.value)}
            required
          />
        </label>
        <label>
          Badge
          <input
            value={form.brand.badge}
            onChange={(e) => setSectionField('brand', 'badge', e.target.value)}
          />
        </label>
        <label>
          Logo URL
          <input
            value={form.brand.logoUrl}
            onChange={(e) => setSectionField('brand', 'logoUrl', e.target.value)}
          />
        </label>
        <label>
          Nav Dropdown Label
          <input
            value={form.navbar.collectionsLabel}
            onChange={(e) => setSectionField('navbar', 'collectionsLabel', e.target.value)}
          />
        </label>
      </fieldset>

      <fieldset disabled={!isAuthorized || saving}>
        <legend>Contact Details</legend>
        <label>
          Phone Display
          <input
            value={form.contact.phoneDisplay}
            onChange={(e) => setSectionField('contact', 'phoneDisplay', e.target.value)}
            required
          />
        </label>
        <label>
          Phone Link (tel:...)
          <input
            value={form.contact.phoneHref}
            onChange={(e) => setSectionField('contact', 'phoneHref', e.target.value)}
            required
          />
        </label>
        <label>
          WhatsApp Number (digits only)
          <input
            value={form.contact.whatsappNumber}
            onChange={(e) => setSectionField('contact', 'whatsappNumber', e.target.value)}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.contact.email}
            onChange={(e) => setSectionField('contact', 'email', e.target.value)}
            required
          />
        </label>
        <label>
          Location
          <input
            value={form.contact.location}
            onChange={(e) => setSectionField('contact', 'location', e.target.value)}
          />
        </label>
        <label>
          Service Area Note
          <input
            value={form.contact.serviceAreaNote}
            onChange={(e) => setSectionField('contact', 'serviceAreaNote', e.target.value)}
          />
        </label>
      </fieldset>

      <fieldset disabled={!isAuthorized || saving}>
        <legend>Hero Section</legend>
        <label>
          Video URL
          <input
            value={form.hero.videoUrl}
            onChange={(e) => setSectionField('hero', 'videoUrl', e.target.value)}
          />
        </label>
        <label>
          Title
          <input
            value={form.hero.title}
            onChange={(e) => setSectionField('hero', 'title', e.target.value)}
            required
          />
        </label>
        <label>
          Highlight Text
          <input
            value={form.hero.highlightText}
            onChange={(e) => setSectionField('hero', 'highlightText', e.target.value)}
          />
        </label>
        <label>
          Subtitle
          <textarea
            value={form.hero.subtitle}
            onChange={(e) => setSectionField('hero', 'subtitle', e.target.value)}
          />
        </label>
        <label>
          Marketing Strip
          <input
            value={form.hero.marketingStrip}
            onChange={(e) => setSectionField('hero', 'marketingStrip', e.target.value)}
          />
        </label>
        <label>
          CTA Label
          <input
            value={form.hero.ctaLabel}
            onChange={(e) => setSectionField('hero', 'ctaLabel', e.target.value)}
          />
        </label>
        <label>
          CTA Path
          <input
            value={form.hero.ctaPath}
            onChange={(e) => setSectionField('hero', 'ctaPath', e.target.value)}
          />
        </label>
      </fieldset>

      <fieldset disabled={!isAuthorized || saving}>
        <legend>About / Story</legend>
        <label>
          Hero Title
          <input
            value={form.story.heroTitle}
            onChange={(e) => setSectionField('story', 'heroTitle', e.target.value)}
          />
        </label>
        <label>
          Hero Subtitle
          <input
            value={form.story.heroSubtitle}
            onChange={(e) => setSectionField('story', 'heroSubtitle', e.target.value)}
          />
        </label>
        <label>
          Image URL
          <input
            value={form.story.imageUrl}
            onChange={(e) => setSectionField('story', 'imageUrl', e.target.value)}
          />
        </label>
        <label>
          Paragraphs (one per line)
          <textarea
            rows={4}
            value={
              Array.isArray(form.story.paragraphs)
                ? form.story.paragraphs.join('\n')
                : form.story.paragraphs
            }
            onChange={(e) => setSectionField('story', 'paragraphs', e.target.value)}
          />
        </label>
        <label>
          Mission
          <textarea
            value={form.story.mission}
            onChange={(e) => setSectionField('story', 'mission', e.target.value)}
          />
        </label>
        <label>
          Vision
          <textarea
            value={form.story.vision}
            onChange={(e) => setSectionField('story', 'vision', e.target.value)}
          />
        </label>
        <label>
          Core Values (comma-separated)
          <input
            value={
              Array.isArray(form.story.coreValues)
                ? form.story.coreValues.join(', ')
                : form.story.coreValues
            }
            onChange={(e) => setSectionField('story', 'coreValues', e.target.value)}
          />
        </label>
      </fieldset>

      <fieldset disabled={!isAuthorized || saving}>
        <legend>Services & Collections ({form.services.length})</legend>
        <div className="service-toolbar">
          <button type="button" onClick={addService}>+ Add Service</button>
          <button type="button" onClick={syncNavbarFromServices}>Sync Navbar Dropdown</button>
        </div>
        {form.services.map((svc, idx) => (
          <div key={idx} className="service-row">
            <input
              placeholder="Service Name"
              value={svc.name}
              onChange={(e) => updateService(idx, 'name', e.target.value)}
            />
            <input
              placeholder="slug (e.g. cctv)"
              value={svc.slug}
              onChange={(e) => updateService(idx, 'slug', e.target.value)}
            />
            <input
              placeholder="Category Group"
              value={svc.categoryGroup || ''}
              onChange={(e) => updateService(idx, 'categoryGroup', e.target.value)}
            />
            <button type="button" onClick={() => removeService(idx)}>Remove</button>
          </div>
        ))}
      </fieldset>

      <fieldset disabled={!isAuthorized || saving}>
        <legend>Contact Page Copy</legend>
        <label>
          Title
          <input
            value={form.contactPage.title}
            onChange={(e) => setSectionField('contactPage', 'title', e.target.value)}
          />
        </label>
        <label>
          Subtitle
          <textarea
            value={form.contactPage.subtitle}
            onChange={(e) => setSectionField('contactPage', 'subtitle', e.target.value)}
          />
        </label>
        <label>
          Button Label
          <input
            value={form.contactPage.formButtonLabel}
            onChange={(e) => setSectionField('contactPage', 'formButtonLabel', e.target.value)}
          />
        </label>
        <label>
          WhatsApp Intro
          <textarea
            value={form.contactPage.whatsappIntro}
            onChange={(e) => setSectionField('contactPage', 'whatsappIntro', e.target.value)}
          />
        </label>
      </fieldset>
    </form>
  );
}
