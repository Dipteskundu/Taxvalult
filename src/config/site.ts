/** Public site metadata (SRS FR-WEB-17: unique titles/descriptions per page). */
export const site = {
  name: 'TaxVault',
  tagline: 'Tax audit evidence, organised and answerable.',
  description:
    'TaxVault is a multi-tenant evidence vault for tax and compliance teams: store audit documents, search them in natural language, get answers with citations, find missing documents and respond to audit notices faster.',
  email: 'hello@taxvault.example',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  origin: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
} as const;

export const navLinks = [
  { href: '/#features', label: 'Features' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#security', label: 'Security' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;

export const footerColumns = [
  {
    title: 'Product',
    links: [
      { href: '/#features', label: 'Features' },
      { href: '/#how-it-works', label: 'How it works' },
      { href: '/#security', label: 'Security' },
      { href: '/register', label: 'Get started' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/contact', label: 'Contact' },
      { href: '/login', label: 'Sign in' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms of Use' },
    ],
  },
] as const;
