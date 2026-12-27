// What an entry in plugins/ may contain. Used by the build, `npm run check-plugins` and the pages.

const LIMITS = {
  name: 40,
  tagline: 90,
  author: 60,
  reason: 200,
  network: 300,
  envDescription: 200,
  envDefault: 200,
  alt: 200,
  url: 300,
  keyword: 30,
  keywords: 10,
  environment: 30,
  extras: 10,
  screenshots: 6,
  ymlBytes: 32 * 1024,
  readmeBytes: 50 * 1024,
  iconBytes: 200 * 1024,
  iconMin: 256,
  iconMax: 1024,
  screenshotBytes: 1024 * 1024,
  screenshotMin: 200,
  screenshotMax: 6000,
};

const CATEGORIES = {
  speakers: { label: 'Speakers', icon: 'ph-speaker-high' },
  notifications: { label: 'Notifications', icon: 'ph-bell' },
  automation: { label: 'Automation', icon: 'ph-lightning' },
  integrations: { label: 'Integrations', icon: 'ph-plugs-connected' },
  tools: { label: 'Tools', icon: 'ph-wrench' },
};

// `label` is what PinePods calls it on the page where a plugin is created.
const SCOPES = {
  devices: {
    label: 'Add devices',
    icon: 'ph-speaker-hifi',
    text: 'Show its own players in your device list, see what they play and take commands for them.',
  },
  playback: {
    label: 'Play episodes',
    icon: 'ph-play',
    text: 'Get links that play episodes from your podcasts.',
  },
  progress: {
    label: 'Save progress',
    icon: 'ph-clock-counter-clockwise',
    text: "Change how far you've listened, and mark episodes as played.",
  },
  queue: {
    label: "See what's next",
    icon: 'ph-queue',
    text: 'Read which episode comes next in your queue or a playlist.',
  },
  interface: {
    label: 'Show settings and actions',
    icon: 'ph-sliders-horizontal',
    text: 'Have its settings in PinePods, and add its actions to episode and podcast menus in your apps. It learns which one you use them on.',
  },
};

const PLATFORMS = {
  'linux/amd64': 'PCs and servers (amd64)',
  'linux/arm64': 'Raspberry Pi and other 64-bit ARM (arm64)',
  'linux/arm/v7': 'Older 32-bit ARM (arm/v7)',
  'linux/arm/v6': 'Raspberry Pi Zero and 1 (arm/v6)',
  'linux/386': '32-bit PCs (386)',
  'linux/riscv64': 'RISC-V (riscv64)',
};

// SPDX ids of licenses approved by the Open Source Initiative, or released as free software.
const LICENSES = [
  '0BSD', 'AFL-3.0', 'AGPL-3.0-only', 'AGPL-3.0-or-later', 'Apache-2.0', 'Artistic-2.0',
  'BlueOak-1.0.0', 'BSD-1-Clause', 'BSD-2-Clause', 'BSD-2-Clause-Patent', 'BSD-3-Clause',
  'BSL-1.0', 'CC0-1.0', 'CDDL-1.0', 'CDDL-1.1', 'CECILL-2.1', 'ECL-2.0', 'EPL-1.0', 'EPL-2.0',
  'EUPL-1.1', 'EUPL-1.2', 'GPL-2.0-only', 'GPL-2.0-or-later', 'GPL-3.0-only', 'GPL-3.0-or-later',
  'ISC', 'LGPL-2.1-only', 'LGPL-2.1-or-later', 'LGPL-3.0-only', 'LGPL-3.0-or-later', 'MIT',
  'MIT-0', 'MPL-2.0', 'MS-PL', 'MS-RL', 'MulanPSL-2.0', 'NCSA', 'OSL-3.0', 'PostgreSQL',
  'Python-2.0', 'Unlicense', 'UPL-1.0', 'Zlib',
];

const FIELDS = {
  required: [
    'id', 'name', 'tagline', 'category', 'author', 'repository', 'license', 'version',
    'min_pinepods', 'image', 'platforms', 'scopes', 'scope_reasons', 'network', 'added', 'updated',
  ],
  optional: ['environment', 'compose_extra', 'links', 'keywords', 'screenshots'],
};

const COMPOSE_EXTRA = [
  'devices', 'volumes', 'ports', 'network_mode', 'group_add',
  'read_only', 'tmpfs', 'cap_drop', 'security_opt',
];

// These only take rights away, so the one useful value is the one that's allowed.
const HARDENING = { read_only: true, cap_drop: ['ALL'], security_opt: ['no-new-privileges:true'] };

// Set for every plugin already, so an entry can't list them.
const BUILT_IN_ENV = ['PINEPODS_URL', 'PINEPODS_TOKEN', 'PINEPODS_TOKEN_FILE'];

const FIRST_VERSION = '0.9.4';

// Taken by a page of the store.
const RESERVED_IDS = ['submit'];

// Decided here and never by an entry. An official entry must also point at our own repositories.
const OFFICIAL_IDS = ['mpv-speaker', 'send-to'];
const OFFICIAL_REPOSITORY = 'https://github.com/madeofpendletonwool/';
const OFFICIAL_IMAGE = 'ghcr.io/madeofpendletonwool/';

function compareVersions(a, b) {
  const parts = (v) => v.split('-')[0].split('.').map(Number);
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i += 1) {
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  }
  return 0;
}

module.exports = {
  LIMITS,
  CATEGORIES,
  SCOPES,
  PLATFORMS,
  LICENSES,
  FIELDS,
  COMPOSE_EXTRA,
  HARDENING,
  BUILT_IN_ENV,
  FIRST_VERSION,
  RESERVED_IDS,
  OFFICIAL_IDS,
  OFFICIAL_REPOSITORY,
  OFFICIAL_IMAGE,
  compareVersions,
};
