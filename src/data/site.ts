export const SITE = {
  name: 'FreeToolsHub',
  tagline: 'Private tools that finish the job.',
  description:
    'Free browser-based utilities for text, images, PDFs, converters, and developer work. Files stay on your device. No account required.',
  url: 'https://freetoolshub-442.pages.dev',
  locale: 'en',
  adsEnabled: false,
  contactEmail: '',
  githubUrl: 'https://github.com/Bial96usmani/freetoolshub',
} as const;

export const NAV = [
  { href: '/tools/', label: 'All tools' },
  { href: '/category/image/', label: 'Image' },
  { href: '/category/pdf/', label: 'PDF' },
  { href: '/category/text/', label: 'Text' },
  { href: '/category/developer/', label: 'Developer' },
  { href: '/category/converters/', label: 'Converters' },
] as const;
