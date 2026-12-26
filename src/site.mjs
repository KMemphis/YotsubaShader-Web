// Site-wide configuration: navigation, sections and sub-navigation.
// Every entry below is a separate URL (no in-page "scroll to section" links).

/** Documentation lives in its own site; pages write `__LEARN__/…` and the build sends every one to the learn home. */
export const LEARN_URL = process.env.LEARN_URL ?? 'https://learn.yotsubashader.com'; // LEARN_URL=http://localhost:4174 to try both sites locally

export const SITE = {
  name: 'Yotsuba Shader',
  tagline: 'Write shaders in C#. Compile for the backend you choose.',
  repo: 'https://github.com/KMemphis/YotsubaShader',
  discord: 'https://discord.gg/YUzj3JXD2w',
  sponsors: 'https://github.com/sponsors/KMemphis',
  email: 'hello@yotsubashader.com',
  sponsorsEmail: 'sponsors@yotsubashader.com',
  legalEmail: 'legal@yotsubashader.com',
  /** Email subscription form handled by follow.it (the form posts straight to it; it keeps the list and sends the emails). */
  subscribeAction: 'https://api.follow.it/subscription-form/bTF4RUpicmRZN0Q3bUVtL28yZWJXd29uNUxPMUhxSHpSK2ZxZmhXV0lKR2JldXFIYkF5bHlZUmNXbW9DYWdZMU9wR1IwQ0lMdlpLcTlKM254L0FUODNJRDFFOFZ2bDJTSXNVdzVXOVZ1S0hUcUZYUjFjUVVZcTRSaytaL0Q4SXh8V2RNK2thSFR6Z09qellKVXVQckFoVmtzcVpycU81cVRJZnVJclZOZzBrTT0=/8',
  feedReleases: 'https://github.com/KMemphis/YotsubaShader/releases.atom',
  feedCommits: 'https://github.com/KMemphis/YotsubaShader/commits/main.atom',
  year: 2026,
  /** Public address of the site (no trailing slash), e.g. SITE_URL=https://example.com. Empty until there is a domain. */
  url: (process.env.SITE_URL || '').replace(/\/+$/, ''),
};

/** Global navigation bar (left → right). */
export const NAV = [
  { id: 'get-started', label: 'Get Started', href: '__LEARN__/' },
  { id: 'syntaxes', label: 'Syntaxes', href: '__LEARNPAGE__/reference/' },
  { id: 'playground', label: 'Playground', href: '/playground/' },
  { id: 'community', label: 'Community', href: '/community/' },
  { id: 'documentation', label: 'Documentation', href: '__LEARN__/reference/' },
];

export const DONATIONS = { id: 'donations', label: 'Donations', href: '/donations/' };

/**
 * Sections with a sub-navigation bar (the "Metal  |  Overview  What's New  Resources" strip).
 * `sub` links are real pages.
 */
export const SECTIONS = {
  home: {
    title: 'Shader Framework',
    standard: true,
    href: '/',
    sub: [
      ['Overview', '/'],
      ["What's New", '/whats-new/'],
      ['Showcases', '/showcases/'],
    ],
  },
  syntaxes: {
    title: 'Syntaxes',
    href: '/syntaxes/',
    sub: [
      ['Overview', '/syntaxes/'],
      ['HLSL', '/syntaxes/hlsl/'],
      ['GLSL', '/syntaxes/glsl/'],
      ['MSL', '/syntaxes/msl/'],
      ['SPIR-V', '/syntaxes/spirv/'],
      ['WGSL', '/syntaxes/wgsl/'],
    ],
  },
  technologies: {
    title: 'Technologies',
    href: '/technologies/',
    sub: [
      ['Overview', '/technologies/'],
    ],
  },
  community: {
    title: 'Community',
    href: '/community/',
    sub: [
      ['Overview', '/community/'],
      ['Contributing', '/community/contributing/'],
      ['Licensing', '/community/licensing/'],
      ['Contact', '/community/contact/'],
    ],
  },
  donations: {
    title: 'Donations',
    href: '/donations/',
    sub: [
      ['Overview', '/donations/'],
      ['Sponsors', '/donations/sponsors/'],
    ],
  },
};

