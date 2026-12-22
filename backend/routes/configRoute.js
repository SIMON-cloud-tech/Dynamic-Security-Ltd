const router = require('express').Router();
const Customization = require('../models/Customization');
// Uncomment and adjust to match your auth middleware file/export:
const { protect } = require('../middleware/authMiddleware');

const rawPhone = (process.env.PHONE_NUMBER || '254789679161').replace(/\D/g, '');
const rawWhatsapp = (process.env.WHATSAPP_NUMBER || rawPhone || '254789679161').replace(/\D/g, '');

const DEFAULT_CONFIG = {
  key: 'site_config',
  brand: {
    name: 'Dynamic Shield Technologies Ltd',
    shortName: 'Dynamic Shield',
    tagline: 'Trusted Security & Smart Automation Solutions',
    badge: '#BESTINCLASS',
    logoUrl: '/logo.jpeg',
  },
  contact: {
    phoneDisplay: process.env.PHONE_NUMBER || '0789 679 161',
    phoneHref: `tel:+${rawPhone}`,
    whatsappNumber: rawWhatsapp,
    email: process.env.CONTACT_EMAIL || 'info@dynamicshield.co.ke',
    location: 'Nairobi, Kenya',
    workingHours: [
      { day: 'Monday – Friday', time: '8:00 AM – 6:00 PM' },
      { day: 'Saturday', time: '9:00 AM – 4:00 PM' },
      { day: 'Sunday', time: 'Closed' },
    ],
    serviceAreaNote: 'Installations & support across Nairobi and countrywide on request.',
  },
  navbar: {
    collectionsLabel: 'Solutions',
    dropdownItems: [
      { label: 'Intruder / Burglar Alarm Systems', path: '/collections/intruder-alarms' },
      { label: 'Networking (LAN / WAN)', path: '/collections/networking' },
      { label: 'CCTV Surveillance Systems', path: '/collections/cctv' },
      { label: 'Power Backup Systems', path: '/collections/power-backup' },
      { label: 'Electric & Razor Fencing', path: '/collections/electric-fencing' },
      { label: 'Biometric Access Control', path: '/collections/biometric-access' },
      { label: 'Motion Sensors', path: '/collections/motion-sensors' },
      { label: 'Intercom Video Door Phone', path: '/collections/intercom-video' },
      { label: 'Fire / Smoke Detectors', path: '/collections/fire-smoke-detectors' },
      { label: 'Swinging / Sliding Gates Automation', path: '/collections/gate-automation' },
    ],
  },
  hero: {
    videoUrl: '/security-hero.mp4',
    title: 'Securing What',
    highlightText: 'Matters Most',
    subtitle: 'Hello! Welcome to Dynamic Shield Technologies Ltd. We look forward to working with you.',
    marketingStrip: 'CCTV • Alarms • Access Control • Gate Automation • #BESTINCLASS',
    ctaLabel: 'Explore Solutions →',
    ctaPath: '/collections/cctv',
  },
  story: {
    heroTitle: 'About Dynamic Shield Technologies Ltd',
    heroSubtitle: 'Smart security, networking, and automation — #BESTINCLASS.',
    imageUrl: '/about-security.webp',
    heading: 'Who We Are',
    paragraphs: [
      'Welcome to Dynamic Shield Technologies Ltd. We deliver reliable security, surveillance, networking, and automation solutions for homes and businesses.',
      'From intruder alarm systems and CCTV surveillance to biometric access control, power backup, and automated gates, our team provides end-to-end installation and support.',
    ],
    tagline: '#BESTINCLASS Security & Automation',
    mission: 'To protect homes and businesses with dependable, modern security and technology systems.',
    vision: 'To be the #BESTINCLASS partner for integrated security, networking, and automation.',
    coreValues: ['Reliability', 'Innovation', 'Integrity'],
  },
  whyChooseUs: {
    eyebrow: 'WHY DYNAMIC SHIELD',
    title: 'Built for Total Protection',
    cards: [
      { iconKey: 'shield', title: 'Complete Security', description: 'Alarms, CCTV, electric fencing, and biometric access under one roof.' },
      { iconKey: 'bolt', title: 'Power & Networking', description: 'Reliable LAN/WAN networking and backup power to keep systems online.' },
      { iconKey: 'tools', title: 'Expert Installation', description: 'Clean setup for homes, offices, estates, and commercial premises.' },
      { iconKey: 'crown', title: '#BESTINCLASS', description: 'Quality hardware and dependable after-sales support.' },
    ],
  },
  services: [
    { name: 'Intruder/Burglar Alarm System', slug: 'intruder-alarms', categoryGroup: 'Security & Alarms' },
    { name: 'Networking-LAN-WAN', slug: 'networking', categoryGroup: 'Networking & Power' },
    { name: 'CCTV Surveillance Systems', slug: 'cctv', categoryGroup: 'Surveillance' },
    { name: 'Power Backup Systems', slug: 'power-backup', categoryGroup: 'Networking & Power' },
    { name: 'Electric & Razor Fencing', slug: 'electric-fencing', categoryGroup: 'Perimeter Security' },
    { name: 'Biometric Access Control', slug: 'biometric-access', categoryGroup: 'Access Control' },
    { name: 'Motion Sensors', slug: 'motion-sensors', categoryGroup: 'Security & Alarms' },
    { name: 'Intercom Video Door Phone', slug: 'intercom-video', categoryGroup: 'Access Control' },
    { name: 'Fire/Smoke Detectors', slug: 'fire-smoke-detectors', categoryGroup: 'Security & Alarms' },
    { name: 'Swinging/Sliding Gates Automation', slug: 'gate-automation', categoryGroup: 'Perimeter Security' },
  ],
  contactPage: {
    title: 'Get in Touch',
    subtitle: 'Need a quote for CCTV, alarms, networking, or gate automation? Reach out and our team will assist you.',
    formButtonLabel: 'Send Quote Request on WhatsApp',
    messagePlaceholder: 'Which product or service are you interested in? Share your location and site type.',
    whatsappIntro: 'Hello Dynamic Shield Technologies Ltd, I would like to inquire about your products & services.',
  },
};

const ALLOWED_KEYS = [
  'brand',
  'contact',
  'navbar',
  'hero',
  'story',
  'whyChooseUs',
  'services',
  'contactPage',
];

const sanitizeSlug = (value = '') =>
  value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const buildLegacyFields = (doc) => ({
  whatsappNumber: process.env.WHATSAPP_NUMBER || doc?.contact?.whatsappNumber || '254789679161',
  phoneNumber: process.env.PHONE_NUMBER || doc?.contact?.whatsappNumber || '254789679161',
  mpesa: {
    paybill: process.env.MPESA_PAYBILL || '',
    businessName: process.env.MPESA_BUSINESS_NAME || doc?.brand?.name || 'DYNAMIC SHIELD TECHNOLOGIES LTD',
    account: process.env.MPESA_ACCOUNT || '',
  },
});

// Public read — seeds DEFAULT_CONFIG if the collection is empty
router.get('/', async (req, res) => {
  try {
    let doc = await Customization.findOne({ key: 'site_config' }).lean();
    if (!doc) {
      doc = (await Customization.create(DEFAULT_CONFIG)).toObject();
    }

    res.json({
      ...buildLegacyFields(doc),
      ...doc,
    });
  } catch (err) {
    console.error('❌ Failed to load customization config, serving defaults:', err.message);
    res.json({
      ...buildLegacyFields(DEFAULT_CONFIG),
      ...DEFAULT_CONFIG,
    });
  }
});

// Update site configuration (add your auth middleware: router.put('/', protect, async (req, res) => {)
router.put('/', protect, async (req, res) => {
  try {
    const payload = { key: 'site_config' };

    for (const field of ALLOWED_KEYS) {
      if (req.body[field] !== undefined) {
        payload[field] = req.body[field];
      }
    }

    if (Array.isArray(payload.services)) {
      payload.services = payload.services.map((s) => ({
        name: (s.name || '').trim(),
        slug: sanitizeSlug(s.slug || s.name),
        categoryGroup: (s.categoryGroup || 'Solutions').trim(),
        shortDescription: (s.shortDescription || '').trim(),
      }));
    }

    const updated = await Customization.findOneAndUpdate(
      { key: 'site_config' },
      { $set: payload },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.json({
      ...buildLegacyFields(updated),
      ...updated,
    });
  } catch (err) {
    console.error('❌ Failed to update customization config:', err);
    res.status(400).json({ message: 'Invalid configuration payload' });
  }
});

// Reset site configuration to DEFAULT_CONFIG (add your auth middleware here too)
router.post('/reset', protect, async (req, res) => {
  try {
    const resetDoc = await Customization.findOneAndUpdate(
      { key: 'site_config' },
      { $set: DEFAULT_CONFIG },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.json({
      ...buildLegacyFields(resetDoc),
      ...resetDoc,
    });
  } catch (err) {
    console.error('❌ Failed to reset customization config:', err);
    res.status(500).json({ message: 'Failed to reset configuration' });
  }
});

module.exports = router;
