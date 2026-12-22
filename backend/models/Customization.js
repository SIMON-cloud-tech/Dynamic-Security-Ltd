
const mongoose = require('mongoose');

const navDropdownItemSchema = new mongoose.Schema({
  label: { type: String, required: true },
  path: { type: String, required: true },
}, { _id: false });

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true }, // e.g., 'cctv', 'intruder-alarms'
  categoryGroup: { type: String, default: 'Solutions' },
  shortDescription: { type: String, default: '' },
}, { _id: false });

const whyCardSchema = new mongoose.Schema({
  iconKey: { type: String, default: 'shield' }, // maps to react-icons on frontend
  title: { type: String, required: true },
  description: { type: String, required: true },
}, { _id: false });

const workingHourSchema = new mongoose.Schema({
  day: { type: String, required: true },
  time: { type: String, required: true },
}, { _id: false });

const customizationSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'site_config' },

    // ── Brand & Navbar ──
    brand: {
      name: { type: String, required: true },
      shortName: { type: String, default: '' },
      tagline: { type: String, default: '' },
      badge: { type: String, default: '' }, // e.g. '#BESTINCLASS'
      logoUrl: { type: String, default: '/logo.jpeg' },
    },

    contact: {
      phoneDisplay: { type: String, required: true },
      phoneHref: { type: String, required: true },
      whatsappNumber: { type: String, required: true }, // digits only e.g. '254789679161'
      email: { type: String, required: true },
      location: { type: String, default: 'Nairobi, Kenya' },
      workingHours: { type: [workingHourSchema], default: [] },
      serviceAreaNote: { type: String, default: '' },
    },

    navbar: {
      collectionsLabel: { type: String, default: 'Solutions' },
      dropdownItems: { type: [navDropdownItemSchema], default: [] },
    },

    // ── Hero Section ──
    hero: {
      videoUrl: { type: String, default: '/hero.mp4' },
      title: { type: String, required: true },
      highlightText: { type: String, default: '' },
      subtitle: { type: String, default: '' },
      marketingStrip: { type: String, default: '' },
      ctaLabel: { type: String, default: 'Explore Solutions →' },
      ctaPath: { type: String, default: '/products' },
    },

    // ── About / Story Section ──
    story: {
      heroTitle: { type: String, default: '' },
      heroSubtitle: { type: String, default: '' },
      imageUrl: { type: String, default: '/about.webp' },
      heading: { type: String, default: 'Who We Are' },
      paragraphs: { type: [String], default: [] },
      tagline: { type: String, default: '' },
      mission: { type: String, default: '' },
      vision: { type: String, default: '' },
      coreValues: { type: [String], default: [] },
    },

    // ── Why Choose Us ──
    whyChooseUs: {
      eyebrow: { type: String, default: '' },
      title: { type: String, default: 'Built Different' },
      cards: { type: [whyCardSchema], default: [] },
    },

    // ── Dynamic Shield 10 Products & Services ──
    services: { type: [serviceSchema], default: [] },

    // ── Contact Page Copy ──
    contactPage: {
      title: { type: String, default: 'Get in Touch' },
      subtitle: { type: String, default: '' },
      formButtonLabel: { type: String, default: 'Send on WhatsApp' },
      messagePlaceholder: { type: String, default: 'Tell us which security system or service you need...' },
      whatsappIntro: { type: String, default: 'Hello Dynamic Shield Technologies Ltd,' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Customization', customizationSchema);
