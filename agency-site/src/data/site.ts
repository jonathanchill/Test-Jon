/**
 * Single source of truth for brand and contact details.
 * Everything here is a PLACEHOLDER until the new business has a name,
 * domain, address and legal entity. Swap once and the whole site updates.
 */
export const site = {
  name: 'ARETIV',
  legalName: '1minus1 Limited',
  tradingName: 'Aretiv Systems',
  companyNumber: '04837228',
  registeredOffice: '124 City Road, London, EC1V 2NX',
  tagline: 'AI that ships. Products that last.',
  shortName: 'OppNo',
  description:
    'Guildford AI and digital product studio. We find where AI pays back, prove it in a fixed-price sprint, then build and run the software behind it.',
  email: 'hello@aretiv.com',
  phone: '+44 (0)1252 413954',
  phoneHref: 'tel:+441252413954',
  addresses: [
    {
      label: 'Guildford studio',
      lines: ['2 Guildford Park Road', 'Guildford', 'Surrey', 'GU2 7ND'],
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=2+Guildford+Park+Road+Guildford+GU2+7ND',
      geo: { lat: 51.2384, lng: -0.5839 },
    },
  ],
  town: 'Guildford',
  county: 'Surrey',
  social: {
    linkedin: 'https://www.linkedin.com/',
    youtube: 'https://www.youtube.com/',
    instagram: 'https://www.instagram.com/',
    x: 'https://x.com/',
  },
  founded: 2026,
  // Shown in the footer and used in schema.org data. Remove any you do not hold.
  certifications: [],
  bookingUrl: '/contact',
  /** Home page showreel. Leave all empty for the placeholder. Set src (self-hosted MP4) or youtubeId / vimeoId. */
  showreel: { src: '', poster: '', youtubeId: '', vimeoId: '' } as { src?: string; poster?: string; youtubeId?: string; vimeoId?: string },
  /** One-line positioning used where the commercial model is explained. */
  positioning: 'We find where AI pays back, prove it in a fixed-price sprint, then build and run the software behind it.',
};

/** Primary navigation: four destinations plus one call to action, so a first-time visitor is not asked to sort themselves before they understand the offer. */
export const nav = [
  { label: 'Services', href: '/services' },
  { label: 'Work', href: '/work' },
  { label: 'Pricing', href: '/approach' },
  { label: 'About', href: '/about' },
];

/** The one call to action used on every page. Change it here and the header, footer, heroes and CTA bands follow. */
export const cta = { label: 'Book a 30-minute call', href: '/contact' };

export const footerNav = [
  { label: 'AI Services', href: '/ai-services' },
  { label: 'Digital Services', href: '/digital-services' },
  { label: 'Sectors', href: '/sectors' },
  { label: 'Insights', href: '/insights' },
  { label: 'AI Readiness Scorecard', href: '/ai-readiness' },
  { label: 'AI Savings Calculator', href: '/ai-savings-calculator' },
  { label: 'Areas we serve', href: '/locations' },
  { label: 'Careers', href: '/careers' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
];
