import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export const DEFAULT_CUSTOMIZATION = {
  brand: {
    name: 'Dynamic Shield Technologies Ltd',
    shortName: 'Dynamic Shield',
    tagline: 'Trusted Security & Smart Automation Solutions',
    badge: '#BESTINCLASS',
    logoUrl: '/logo.jpeg',
  },
  contact: {
    phoneDisplay: '0789 679 161',
    phoneHref: 'tel:+254789679161',
    whatsappNumber: '254789679161',
    email: 'info@dynamicshield.co.ke',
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
  services: [],
  contactPage: {
    title: 'Get in Touch',
    subtitle: 'Need a quote for CCTV, alarms, networking, or gate automation? Reach out and our team will assist you.',
    formButtonLabel: 'Send Quote Request on WhatsApp',
    messagePlaceholder: 'Which product or service are you interested in? Share your location and site type.',
    whatsappIntro: 'Hello Dynamic Shield Technologies Ltd, I would like to inquire about your products & services.',
  },
};

const CustomizationContext = createContext({
  config: DEFAULT_CUSTOMIZATION,
  loading: true,
  refreshConfig: async () => {},
});

export function CustomizationProvider({ children }) {
  const [config, setConfig] = useState(DEFAULT_CUSTOMIZATION);
  const [loading, setLoading] = useState(true);

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/config`, { credentials: 'include' });
      if (!res.ok) return;
      const data = await res.json();
      setConfig((prev) => ({
        ...prev,
        ...data,
        brand: { ...prev.brand, ...(data.brand || {}) },
        contact: { ...prev.contact, ...(data.contact || {}) },
        navbar: { ...prev.navbar, ...(data.navbar || {}) },
        hero: { ...prev.hero, ...(data.hero || {}) },
        story: { ...prev.story, ...(data.story || {}) },
        whyChooseUs: { ...prev.whyChooseUs, ...(data.whyChooseUs || {}) },
        contactPage: { ...prev.contactPage, ...(data.contactPage || {}) },
        services: Array.isArray(data.services) && data.services.length ? data.services : prev.services,
      }));
    } catch {
      // Keep DEFAULT_CUSTOMIZATION if the server or DB is unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return (
    <CustomizationContext.Provider value={{ config, loading, refreshConfig: loadConfig }}>
      {children}
    </CustomizationContext.Provider>
  );
}

export const useCustomization = () => useContext(CustomizationContext);
