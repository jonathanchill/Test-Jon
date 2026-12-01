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
  phone: '+44 (0)20 0000 0000',
  phoneHref: 'tel:+442000000000',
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
};

export const nav = [
  { label: 'AI Services', href: '/ai-services' },
  { label: 'Digital Services', href: '/digital-services' },
  { label: 'Approach & Pricing', href: '/approach' },
  { label: 'Work', href: '/work' },
  { label: 'Sectors', href: '/sectors' },
  { label: 'About', href: '/about' },
  { label: 'Insights', href: '/insights' },
];

export const footerNav = [
  { label: 'AI Readiness Scorecard', href: '/ai-readiness' },
  { label: 'Areas we serve', href: '/locations' },
  { label: 'Careers', href: '/careers' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
];
