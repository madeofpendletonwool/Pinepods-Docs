// Reads and checks the entries in plugins/. The build and `npm run check-plugins` both use this.

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const rules = require('./rules');
const { readImage } = require('./images');
const { parseReadme } = require('./readme');

const { LIMITS } = rules;

// Control characters, and characters that reorder or hide text.
const UNSAFE = /[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u200b\u200e\u200f\u2028-\u202e\u2060-\u2069\ufeff\ufff9-\ufffb]/;
const UNSAFE_IN_README = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u061c\u200e\u200f\u2028-\u202e\u2066-\u2069]/;

const VERSION = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})(-[0-9A-Za-z][0-9A-Za-z.-]{0,30})?$/;
const IMAGE = /^((?:[a-z0-9-]+\.)+[a-z0-9-]+(?::\d{1,5})?(?:\/[a-z0-9]+(?:[._-]+[a-z0-9]+)*)+)(?::([\w][\w.-]{0,127}))?(@sha256:[0-9a-f]{64})?$/;

const show = (value) => {
  const text = typeof value === 'string' ? JSON.stringify(value) : String(JSON.stringify(value));
  return text.length > 80 ? `${text.slice(0, 77)}...` : text;
};
const isMap = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const list = (items) => items.join(', ');

class Report {
  constructor() {
    this.errors = [];
  }

  add(file, field, message, line) {
    this.errors.push({ file, field, message, line });
  }
}

/** Checks on one plugin.yml. `bad(field, message)` records a problem. */
function checkFields(data, id, bad) {
  const text = (field, value, max, { min = 1 } = {}) => {
    if (typeof value !== 'string') {
      bad(field, value === undefined || value === null ? 'is missing' : `must be text; put quotes around ${show(value)}`);
      return false;
    }
    if (value !== value.trim()) bad(field, 'has spaces at the start or the end');
    else if (value.length < min) bad(field, 'is empty');
    else if (value.length > max) bad(field, `is ${value.length} characters long; at most ${max} fit`);
    else if (UNSAFE.test(value)) bad(field, 'must be one line, without control characters or invisible ones');
    else return true;
    return false;
  };

  const keys = (field, value, allowed) => {
    for (const key of Object.keys(value)) {
      if (!allowed.includes(key)) bad(field ? `${field}.${key}`.slice(0, 80) : key.slice(0, 80), `isn't a known field. Known ones: ${list(allowed)}`);
    }
  };

  const items = (field, value, { min = 0, max }) => {
    if (!Array.isArray(value)) {
      bad(field, 'must be a list, such as [one, two]');
      return [];
    }
    if (value.length < min) bad(field, 'needs at least one entry');
    if (value.length > max) bad(field, `has ${value.length} entries; at most ${max} are allowed`);
    return value.slice(0, max);
  };

  const unique = (field, values) => {
    const seen = new Set();
    for (const value of values) {
      if (seen.has(value)) bad(field, `lists ${show(value)} twice`);
      seen.add(value);
    }
  };

  const oneOf = (field, value, allowed) => {
    if (!allowed.includes(value)) bad(field, `${show(value)} isn't one of: ${list(allowed)}`);
  };

  const link = (field, value) => {
    if (!text(field, value, LIMITS.url)) return;
    let url;
    try {
      url = new URL(value);
    } catch {
      bad(field, `${show(value)} isn't a full address. It should look like https://github.com/you/your-plugin`);
      return;
    }
    if (url.protocol !== 'https:') bad(field, `must start with https://, not ${url.protocol}//`);
    else if (url.username || url.password) bad(field, "can't contain a user name or password");
    else if (!/\.[a-z][a-z0-9-]*$/i.test(url.hostname) || url.hostname.endsWith('.local')) bad(field, 'must be an address that everyone can open');
    else if (/[\s"'<>\\`]/.test(value)) bad(field, 'contains characters that need to be encoded');
  };

  const date = (field, value) => {
    if (!text(field, value, 10)) return false;
    const parsed = new Date(`${value}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
      bad(field, `${show(value)} isn't a date like 2026-12-27`);
      return false;
    }
    // A day of slack, for time zones.
    if (parsed.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
      bad(field, `${value} is in the future`);
      return false;
    }
    return true;
  };

  keys('', data, [...rules.FIELDS.required, ...rules.FIELDS.optional]);
  const official = rules.OFFICIAL_IDS.includes(id);

  if (data.id !== id) bad('id', `${show(data.id)} must be the same as the folder's name, ${show(id)}`);

  if (text('name', data.name, LIMITS.name) && !official && /official/i.test(data.name)) {
    bad('name', 'can\'t say "official"; that badge is given by the PinePods project');
  }
  text('tagline', data.tagline, LIMITS.tagline);
  oneOf('category', data.category, Object.keys(rules.CATEGORIES));

  if (!isMap(data.author)) bad('author', 'must look like {name: Your Name, github: your-user-name}');
  else {
    keys('author', data.author, ['name', 'github']);
    if (text('author.name', data.author.name, LIMITS.author) && !official && /pine\W?pods/i.test(data.author.name)) {
      bad('author.name', "can't be PinePods; use your own name");
    }
    if (text('author.github', data.author.github, 39) && !/^[a-z0-9](?:-?[a-z0-9])*$/i.test(data.author.github)) {
      bad('author.github', `${show(data.author.github)} isn't a GitHub user name. Write it without @ or the address`);
    }
  }

  link('repository', data.repository);
  if (official && !String(data.repository).startsWith(rules.OFFICIAL_REPOSITORY)) {
    bad('repository', `an official plugin lives under ${rules.OFFICIAL_REPOSITORY}`);
  }

  if (/^https:\/\/github\.com\/you\//.test(data.repository)) bad('repository', "is still the template's example; use your own");

  if (text('license', data.license, 40) && !rules.LICENSES.includes(data.license)) {
    const close = rules.LICENSES.filter((l) => l.toLowerCase().startsWith(data.license.toLowerCase().replace(/[^a-z0-9]*(v?)(\d)/, '-$2')));
    bad(
      'license',
      `${show(data.license)} isn't an open source license we know by its SPDX id, such as MIT, Apache-2.0 or GPL-3.0-only.${
        close.length ? ` Did you mean ${close.join(' or ')}?` : ' If yours is approved by opensource.org, say so in the pull request'
      }`,
    );
  }

  const versionOk = text('version', data.version, 50) && VERSION.test(data.version);
  if (typeof data.version === 'string' && !versionOk) bad('version', `${show(data.version)} must have three numbers, such as 1.0.0`);

  if (text('min_pinepods', data.min_pinepods, 20)) {
    if (!/^\d+\.\d+\.\d+$/.test(data.min_pinepods)) bad('min_pinepods', `${show(data.min_pinepods)} must have three numbers, such as ${rules.FIRST_VERSION}`);
    else if (rules.compareVersions(data.min_pinepods, rules.FIRST_VERSION) < 0) bad('min_pinepods', `plugins need at least PinePods ${rules.FIRST_VERSION}`);
  }

  if (text('image', data.image, 300)) {
    const match = IMAGE.exec(data.image);
    const tag = match?.[2];
    if (!match) {
      bad('image', `${show(data.image)} isn't a full image name with its registry, such as ghcr.io/you/your-plugin:1.0.0`);
    } else if (!tag) {
      bad('image', `has no tag. Pin the version, such as ${show(`${match[1]}:${versionOk ? data.version : '1.0.0'}`)}`);
    } else if (versionOk && !new RegExp(`^v?${data.version.replace(/\./g, '\\.')}(-[\\w.-]+)?$`).test(tag)) {
      bad('image', `the tag ${show(tag)} must be the version, ${show(data.version)}, so that everyone gets exactly what's listed here`);
    } else if (/^(latest|main|master|edge|nightly|dev|stable)/i.test(tag)) {
      bad('image', `the tag ${show(tag)} changes over time. Pin a version`);
    }
    if (official && !data.image.startsWith(rules.OFFICIAL_IMAGE)) bad('image', `an official plugin's image is under ${rules.OFFICIAL_IMAGE}`);
  }

  const platforms = items('platforms', data.platforms, { min: 1, max: 6 });
  platforms.forEach((p) => oneOf('platforms', p, Object.keys(rules.PLATFORMS)));
  unique('platforms', platforms);

  const known = Object.keys(rules.SCOPES);
  const scopes = items('scopes', data.scopes, { min: 1, max: 10 });
  scopes.forEach((s) => oneOf('scopes', s, known));
  unique('scopes', scopes);
  if (!isMap(data.scope_reasons)) bad('scope_reasons', 'must give a reason for every scope, such as {queue: "Plays the next episode by itself"}');
  else {
    for (const scope of scopes.filter((s) => known.includes(s))) {
      if (!has(data.scope_reasons, scope)) bad(`scope_reasons.${scope}`, 'is missing. Say why the plugin needs this');
      else text(`scope_reasons.${scope}`, data.scope_reasons[scope], LIMITS.reason, { min: 5 });
    }
    for (const key of Object.keys(data.scope_reasons)) {
      if (!scopes.includes(key)) bad(`scope_reasons.${key}`.slice(0, 80), "is for something that isn't in scopes");
    }
  }

  text('network', data.network, LIMITS.network);

  if (has(data, 'environment')) {
    const env = items('environment', data.environment, { max: LIMITS.environment });
    env.forEach((variable, i) => {
      const field = `environment[${i}]`;
      if (!isMap(variable)) {
        bad(field, 'must look like {name: SPEAKER_NAME, description: "...", required: false}');
        return;
      }
      keys(field, variable, ['name', 'default', 'description', 'required', 'secret']);
      if (text(`${field}.name`, variable.name, 60)) {
        if (!/^[A-Z][A-Z0-9_]*$/.test(variable.name)) bad(`${field}.name`, `${show(variable.name)} must be capital letters, digits and _`);
        if (rules.BUILT_IN_ENV.includes(variable.name)) bad(`${field}.name`, `${variable.name} is set for every plugin; leave it out`);
      }
      text(`${field}.description`, variable.description, LIMITS.envDescription);
      if (has(variable, 'default') && variable.default !== '') text(`${field}.default`, variable.default, LIMITS.envDefault);
      for (const flag of ['required', 'secret']) {
        if (has(variable, flag) && typeof variable[flag] !== 'boolean') bad(`${field}.${flag}`, 'must be true or false');
      }
      if (variable.secret === true && variable.default) bad(`${field}.default`, "a secret can't have a default");
    });
    unique('environment', env.filter(isMap).map((v) => v.name));
  }

  if (has(data, 'compose_extra')) checkComposeExtra(data.compose_extra, { bad, keys, items, unique });

  if (has(data, 'links')) {
    if (!isMap(data.links)) bad('links', 'must look like {docs: https://..., issues: https://...}');
    else {
      keys('links', data.links, ['docs', 'issues']);
      for (const key of ['docs', 'issues']) if (has(data.links, key)) link(`links.${key}`, data.links[key]);
    }
  }

  if (has(data, 'keywords')) {
    const keywords = items('keywords', data.keywords, { max: LIMITS.keywords });
    keywords.forEach((k, i) => text(`keywords[${i}]`, k, LIMITS.keyword));
    unique('keywords', keywords);
  }

  if (date('added', data.added) & date('updated', data.updated) && data.updated < data.added) {
    bad('updated', "can't be before added");
  }
}

const FOLDER = /^\/(srv|mnt|media|data)\/[^/]/;
const AUDIO_SOCKET = /^\/run\/user\/\d+\/(pulse(\/native)?|pipewire-0)$/;
const CLOCK = ['/etc/localtime', '/etc/timezone'];
const DEVICE = /^\/dev\/(snd|dri|serial|gpiomem|ttyUSB\d+|ttyACM\d+|ttyAMA\d+|video\d+|cec\d+|i2c-\d+|spidev\d+\.\d+)(\/[\w.:-]+)*$/;
const GROUPS = ['audio', 'video', 'render', 'dialout', 'gpio', 'i2c', 'spi', 'plugdev'];
const DANGEROUS = ['privileged', 'cap_add', 'pid', 'ipc', 'userns_mode', 'user'];

function checkComposeExtra(extra, { bad, keys, items, unique }) {
  if (!isMap(extra)) {
    bad('compose_extra', 'must look like {devices: ["/dev/snd:/dev/snd"]}');
    return;
  }
  for (const key of DANGEROUS) {
    if (has(extra, key)) bad(`compose_extra.${key}`, "isn't allowed: it would give the plugin control over the computer it runs on");
  }
  keys('compose_extra', Object.fromEntries(Object.entries(extra).filter(([k]) => !DANGEROUS.includes(k))), rules.COMPOSE_EXTRA);

  const each = (key, check) => {
    if (!has(extra, key)) return;
    const values = items(`compose_extra.${key}`, extra[key], { min: 1, max: LIMITS.extras });
    unique(`compose_extra.${key}`, values);
    values.forEach((value, i) => {
      const field = `compose_extra.${key}[${i}]`;
      if (typeof value !== 'string') bad(field, `must be text; put quotes around ${show(value)}`);
      else if (value.length > 200 || UNSAFE.test(value) || /[$`\\\s]/.test(value)) {
        bad(field, `${show(value)} can't contain spaces, \\ or $variables`);
      } else check(value, field);
    });
  };

  each('volumes', (value, field) => {
    const [source, target, mode, ...rest] = value.split(':');
    if (/(docker|containerd|podman|crio)[\w.-]*\.sock/i.test(value)) {
      bad(field, "the Docker socket isn't allowed: it gives control over the whole computer");
      return;
    }
    const clean = (p) => path.posix.normalize(p) === p && !p.split('/').includes('..');
    const named = /^[a-z0-9][a-z0-9_.-]*$/i.test(source);
    const beside = /^\.\/[^/]/.test(source) && clean(source.slice(2)) && source.length > 2;
    const absolute = clean(source) && (FOLDER.test(source) || AUDIO_SOCKET.test(source) || CLOCK.includes(source));
    if (!named && !beside && !absolute) {
      bad(field, `${show(source)} isn't allowed. Use a named volume (data:/data), a folder next to the compose file (./data:/data) or one under /srv, /mnt, /media or /data; never a system folder`);
    }
    if (!target || !target.startsWith('/') || target === '/' || !clean(target)) bad(field, `must say where it goes in the container, such as ${show(`${source}:/data`)}`);
    if (rest.length || (mode !== undefined && !/^(ro|rw|z|Z)(,(ro|rw|z|Z))*$/.test(mode))) bad(field, 'may only end in :ro or :rw');
    else if (CLOCK.includes(source) && !/\bro\b/.test(mode || '')) bad(field, 'must end in :ro');
  });

  each('devices', (value, field) => {
    const [source, target, mode, ...rest] = value.split(':');
    if (!DEVICE.test(source) || source.split('/').includes('..')) {
      bad(field, `${show(source)} isn't a device a plugin may use. Allowed: sound, graphics, video, serial, CEC and GPIO devices. If you need another one, ask in the pull request`);
    } else if ((target !== undefined && (!target.startsWith('/dev/') || target.split('/').includes('..'))) || rest.length || (mode !== undefined && !/^[rwm]{1,3}$/.test(mode))) {
      bad(field, `must look like ${show(`${source}:${source}`)}`);
    }
  });

  each('ports', (value, field) => {
    const match = /^(?:(\d{1,3}(?:\.\d{1,3}){3}):)?(\d{1,5}):(\d{1,5})(?:\/(tcp|udp))?$/.exec(value);
    const valid = match && [match[2], match[3]].every((p) => p > 0 && p < 65536) && (match[1] || '0').split('.').every((n) => n < 256);
    if (!valid) bad(field, `${show(value)} must look like "8080:8080" or "5353:5353/udp"`);
  });

  each('group_add', (value, field) => {
    if (!GROUPS.includes(value) && !/^[1-9]\d{0,9}$/.test(value)) bad(field, `${show(value)} isn't allowed. Use one of ${list(GROUPS)}, or a group's number in quotes`);
  });

  each('tmpfs', (value, field) => {
    if (!/^\/[\w.-]+(\/[\w.-]+)*$/.test(value) || value.split('/').some((part) => part === '.' || part === '..')) {
      bad(field, `${show(value)} must be a folder inside the container, such as "/tmp"`);
    }
  });

  for (const [key, allowed] of Object.entries(rules.HARDENING)) {
    if (has(extra, key) && JSON.stringify(extra[key]) !== JSON.stringify(allowed)) {
      bad(`compose_extra.${key}`, `can only be ${JSON.stringify(allowed)}`);
    }
  }

  if (has(extra, 'network_mode')) {
    if (!['host', 'bridge'].includes(extra.network_mode)) bad('compose_extra.network_mode', `${show(extra.network_mode)} isn't one of: host, bridge`);
    if (extra.network_mode === 'host' && has(extra, 'ports')) bad('compose_extra.ports', "don't do anything with network_mode: host; leave one of them out");
  }
}

/** Reads one folder. Always returns; the problems go into the report. */
async function readEntry(root, id, report) {
  const dir = path.join(root, id);
  const at = (name) => `plugins/${id}${name ? `/${name}` : ''}`;
  const before = report.errors.length;

  if (!/^[a-z0-9-]{3,40}$/.test(id)) report.add(at(), null, 'the folder\'s name must be 3 to 40 characters: small letters, digits and -');
  if (rules.RESERVED_IDS.includes(id)) report.add(at(), null, `${show(id)} is used by a page of the store; choose another id`);

  // Never follows a link: it could point at any file of the machine that builds the site.
  const read = (name, max, hint) => {
    const file = path.join(dir, name);
    const stat = fs.lstatSync(file, { throwIfNoEntry: false });
    if (!stat) report.add(at(name), null, `is missing. ${hint}`);
    else if (!stat.isFile()) report.add(at(name), null, 'must be an ordinary file, not a link or a folder');
    else if (stat.size > max) report.add(at(name), null, `is ${Math.ceil(stat.size / 1024)} KB; at most ${max / 1024} KB fit`);
    else return fs.readFileSync(file);
    return null;
  };

  const source = read('plugin.yml', LIMITS.ymlBytes, 'It describes the plugin');
  let data;
  if (source) {
    try {
      // The core schema: dates stay text, and there are no custom types.
      data = yaml.load(source.toString('utf8'), { schema: yaml.CORE_SCHEMA });
    } catch (error) {
      report.add(at('plugin.yml'), null, `can't be read: ${error.reason || error.message}. Text that contains ": " or starts with a special character needs quotes`, error.mark ? error.mark.line + 1 : undefined);
    }
    if (data !== undefined && !isMap(data)) {
      report.add(at('plugin.yml'), null, 'must be a list of fields, such as "id: my-plugin"');
      data = undefined;
    } else if (data === undefined && !report.errors.some((e) => e.file === at('plugin.yml'))) {
      report.add(at('plugin.yml'), null, 'is empty');
    }
  }
  if (data) checkFields(data, id, (field, message) => report.add(at('plugin.yml'), field, message));

  const picture = (name, { bytes, types, check, hint }) => {
    const buf = read(name, bytes, hint);
    if (!buf) return null;
    const image = readImage(buf);
    if (!image || !types.includes(image.type)) {
      report.add(at(name), null, `isn't a ${types.join(' or ').toUpperCase()} picture, or it is damaged. Renaming a file doesn't convert it`);
      return null;
    }
    const problem = check(image);
    if (problem) report.add(at(name), null, `is ${image.width} x ${image.height} pixels; ${problem}`);
    return { file: path.join(dir, name), width: image.width, height: image.height };
  };

  const icon = picture('icon.png', {
    bytes: LIMITS.iconBytes,
    types: ['png'],
    hint: `Add a square PNG of ${LIMITS.iconMin} to ${LIMITS.iconMax} pixels`,
    check: ({ width, height }) =>
      width !== height || width < LIMITS.iconMin || width > LIMITS.iconMax
        ? `it must be square, ${LIMITS.iconMin} to ${LIMITS.iconMax} pixels on each side`
        : null,
  });

  const screenshots = [];
  const listed = new Set();
  if (data && has(data, 'screenshots')) {
    if (!Array.isArray(data.screenshots)) report.add(at('plugin.yml'), 'screenshots', 'must be a list, such as [{file: device.png, alt: "The speaker in the device list"}]');
    else {
      if (data.screenshots.length > LIMITS.screenshots) report.add(at('plugin.yml'), 'screenshots', `has ${data.screenshots.length} entries; at most ${LIMITS.screenshots} are allowed`);
      data.screenshots.slice(0, LIMITS.screenshots).forEach((shot, i) => {
        const field = `screenshots[${i}]`;
        const bad = (name, message) => report.add(at('plugin.yml'), `${field}${name}`, message);
        if (!isMap(shot)) {
          bad('', 'must look like {file: device.png, alt: "The speaker in the device list"}');
          return;
        }
        for (const key of Object.keys(shot)) if (!['file', 'alt'].includes(key)) bad(`.${key}`.slice(0, 60), "isn't a known field. Known ones: file, alt");
        if (typeof shot.alt !== 'string' || !shot.alt.trim() || shot.alt.length > LIMITS.alt || UNSAFE.test(shot.alt)) {
          bad('.alt', `must say in at most ${LIMITS.alt} characters what the picture shows, for people who can't see it`);
        }
        if (typeof shot.file !== 'string' || !/^[a-z0-9][a-z0-9._-]{0,60}\.(png|webp)$/i.test(shot.file)) {
          bad('.file', `${show(shot.file)} must be the name of a .png or .webp in screenshots/, without the folder`);
          return;
        }
        if (listed.has(shot.file)) {
          bad('.file', `lists ${show(shot.file)} twice`);
          return;
        }
        listed.add(shot.file);
        const image = picture(`screenshots/${shot.file}`, {
          bytes: LIMITS.screenshotBytes,
          types: [shot.file.toLowerCase().endsWith('.png') ? 'png' : 'webp'],
          hint: 'plugin.yml lists it',
          check: ({ width, height }) =>
            Math.min(width, height) < LIMITS.screenshotMin || Math.max(width, height) > LIMITS.screenshotMax
              ? `each side must be ${LIMITS.screenshotMin} to ${LIMITS.screenshotMax}`
              : null,
        });
        if (image) screenshots.push({ ...image, alt: shot.alt });
      });
    }
  }

  // Everything in the folder has a purpose, so nothing slips in unseen.
  const ignored = (name) => name === '.DS_Store';
  for (const name of fs.readdirSync(dir).filter((n) => !ignored(n))) {
    if (name === 'screenshots') {
      if (!fs.lstatSync(path.join(dir, name)).isDirectory()) report.add(at(name), null, 'must be a folder');
      else {
        for (const shot of fs.readdirSync(path.join(dir, name)).filter((n) => !ignored(n) && !listed.has(n))) {
          report.add(at(`screenshots/${shot}`), null, "isn't listed under screenshots in plugin.yml. List it or remove it");
        }
      }
    } else if (!['plugin.yml', 'icon.png', 'README.md'].includes(name)) {
      report.add(at(name), null, "doesn't belong here. An entry has plugin.yml, icon.png, README.md and screenshots/; the plugin's code stays in its own repository");
    }
  }

  const readmeSource = read('README.md', LIMITS.readmeBytes, 'It is the long description on the plugin\'s page');
  let readme = null;
  if (readmeSource) {
    const markdown = readmeSource.toString('utf8').replace(/^\ufeff/, '');
    const badLine = markdown.split('\n').findIndex((line) => UNSAFE_IN_README.test(line));
    if (badLine >= 0) report.add(at('README.md'), null, 'contains control characters, or ones that change the direction of text', badLine + 1);
    try {
      const { tree, errors } = await parseReadme(markdown, data?.name);
      errors.forEach((e) => report.add(at('README.md'), null, e.message, e.line));
      readme = tree;
    } catch (error) {
      report.add(at('README.md'), null, `can't be read: ${error.message}`);
    }
  }

  if (report.errors.length > before) return null;
  return { ...data, official: rules.OFFICIAL_IDS.includes(id), icon, screenshots, readme };
}

/** Reads every entry below `root`. Returns { entries, errors }. */
async function readEntries(root) {
  const report = new Report();
  const entries = [];
  if (!fs.existsSync(root)) return { entries, errors: [] };
  for (const item of fs.readdirSync(root, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (item.name === 'README.md' || item.name === '.DS_Store') continue;
    if (!item.isDirectory()) {
      report.add(`plugins/${item.name}`, null, "doesn't belong here. Each plugin has a folder of its own: plugins/your-plugin/");
      continue;
    }
    const entry = await readEntry(root, item.name, report);
    if (entry) {
      const twin = entries.find((e) => e.name.toLowerCase() === entry.name.toLowerCase());
      if (twin) report.add(`plugins/${item.name}/plugin.yml`, 'name', `${show(entry.name)} is already used by plugins/${twin.id}`);
      else entries.push(entry);
    }
  }
  return { entries, errors: report.errors };
}

function formatError({ file, field, message, line }) {
  // A file name is a stranger's text as well.
  const where = file.replace(new RegExp(UNSAFE.source, 'g'), '?');
  return `${where}${line ? `:${line}` : ''}${field ? `  ${field.replace(new RegExp(UNSAFE.source, 'g'), '?')}` : ''}: ${message}`;
}

module.exports = { readEntries, formatError };
