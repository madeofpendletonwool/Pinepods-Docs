const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { after, test } = require('node:test');
const yaml = require('js-yaml');
const { composeFile } = require('../compose');
const { readImage } = require('../images');
const { parseReadme } = require('../readme');
const { readEntries, formatError } = require('../validate');

const FIXTURES = path.join(__dirname, 'fixtures');
const GOOD = path.join(FIXTURES, 'example-speaker');
const temporary = [];

after(() => temporary.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true })));

/** A copy of the good entry in a folder of its own, changed by `change(data, dir)`. */
function entry(change = () => {}, id = 'example-speaker') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'plugin-store-'));
  temporary.push(root);
  const dir = path.join(root, id);
  fs.cpSync(GOOD, dir, { recursive: true });
  const file = path.join(dir, 'plugin.yml');
  const data = yaml.load(fs.readFileSync(file, 'utf8'), { schema: yaml.CORE_SCHEMA });
  data.id = id;
  const text = change(data, dir);
  fs.writeFileSync(file, typeof text === 'string' ? text : yaml.dump(data));
  return root;
}

async function problems(change, id) {
  const { errors } = await readEntries(entry(change, id));
  return errors.map(formatError);
}

async function refuses(change, pattern, id) {
  const found = await problems(change, id);
  assert.ok(found.some((p) => pattern.test(p)), `expected ${pattern}, got:\n${found.join('\n') || '(nothing)'}`);
}

test('the fixtures are good, and no entry can call itself official', async () => {
  const { entries, errors } = await readEntries(FIXTURES);
  assert.deepEqual(errors, []);
  assert.deepEqual(entries.map((e) => e.id), ['example-notifier', 'example-speaker', 'example-tool']);
  assert.ok(entries.every((e) => e.official === false));
  await refuses((d) => { d.official = true; }, /official: isn't a known field/);
});

test("the site's own entries are good", async () => {
  assert.deepEqual((await readEntries(path.join(__dirname, '../../../plugins'))).errors, []);
});

test('the example in the guide is good', async () => {
  const guide = fs.readFileSync(path.join(__dirname, '../../pages/plugins/submit.mdx'), 'utf8');
  const [, example] = /```yaml title="plugin.yml"\n([\s\S]*?)```/.exec(guide);
  assert.deepEqual(
    await problems((d, dir) => {
      fs.rmSync(path.join(dir, 'screenshots'), { recursive: true });
      return example;
    }, 'your-plugin'),
    [],
  );
});

test('official ids belong to our own repositories', async () => {
  await refuses(() => {}, /repository: an official plugin lives under/, 'send-to');
  await refuses(() => {}, /image: an official plugin's image/, 'send-to');
  const { entries } = await readEntries(entry((d) => {
    d.repository = 'https://github.com/madeofpendletonwool/pinepods-plugins';
    d.image = 'ghcr.io/madeofpendletonwool/pinepods-send-to:1.2.0';
  }, 'send-to'));
  assert.equal(entries[0].official, true);
});

const BAD_FIELDS = {
  'every field is needed': [(d) => { delete d.network; }, /network: is missing/],
  'the id matches the folder': [(d) => { d.id = 'other'; }, /id: "other" must be the same as the folder/],
  'unknown fields': [(d) => { d.homepage = 'x'; }, /homepage: isn't a known field/],
  'unknown nested fields': [(d) => { d.author.email = 'x'; }, /author\.email: isn't a known field/],
  'long taglines': [(d) => { d.tagline = 'x'.repeat(91); }, /tagline: is 91 characters long; at most 90 fit/],
  'text over several lines': [(d) => { d.tagline = 'one\ntwo'; }, /tagline: must be one line/],
  'text that changes direction': [(d) => { d.name = 'abc\u202egnp'; }, /name: must be one line, without control/],
  'numbers without quotes': [(d) => { d.version = 1.5; }, /version: must be text; put quotes around 1.5/],
  'short versions': [(d) => { d.version = '1.0'; }, /version: "1.0" must have three numbers/],
  'categories': [(d) => { d.category = 'games'; }, /category: "games" isn't one of/],
  'http links': [(d) => { d.repository = 'http://github.com/a/b'; }, /repository: must start with https/],
  'leftovers of the template': [(d) => { d.repository = 'https://github.com/you/my-plugin'; }, /repository: is still the template's example/],
  'javascript links': [(d) => { d.links.docs = 'javascript:alert(1)'; }, /links\.docs: must start with https/],
  'links with a password': [(d) => { d.links.docs = 'https://a:b@example.com'; }, /user name or password/],
  'private addresses': [(d) => { d.links.issues = 'https://192.168.1.2/x'; }, /everyone can open/],
  'closed licenses': [(d) => { d.license = 'BUSL-1.1'; }, /license: "BUSL-1.1" isn't an open source license/],
  'loose licenses': [(d) => { d.license = 'GPL-3.0'; }, /Did you mean GPL-3.0-only or GPL-3.0-or-later/],
  'images without a tag': [(d) => { d.image = 'ghcr.io/a/b'; }, /image: has no tag\. Pin the version, such as "ghcr\.io\/a\/b:1\.2\.0"/],
  'latest': [(d) => { d.image = 'ghcr.io/a/b:latest'; }, /the tag "latest" must be the version/],
  'images of another version': [(d) => { d.image = 'ghcr.io/a/b:1.2.01'; }, /must be the version/],
  'images without a registry': [(d) => { d.image = 'a/b:1.2.0'; }, /isn't a full image name/],
  'images that add YAML': [(d) => { d.image = 'ghcr.io/a/b:1.2.0"\nprivileged: true'; }, /image: must be one line/],
  'old PinePods': [(d) => { d.min_pinepods = '0.9.3'; }, /plugins need at least PinePods 0\.9\.4/],
  'platforms': [(d) => { d.platforms = ['windows']; }, /platforms: "windows" isn't one of/],
  'unknown scopes': [(d) => { d.scopes.push('admin'); }, /scopes: "admin" isn't one of/],
  'no scopes': [(d) => { d.scopes = []; d.scope_reasons = {}; }, /scopes: needs at least one/],
  'scopes without a reason': [(d) => { delete d.scope_reasons.queue; }, /scope_reasons\.queue: is missing/],
  'reasons without a scope': [(d) => { d.scopes.pop(); }, /scope_reasons\.interface: is for something that isn't in scopes/],
  'names of PinePods': [(d) => { d.author.name = 'PinePods'; }, /author\.name: can't be PinePods/],
  'claims to be official': [(d) => { d.name = 'Official Speaker'; }, /name: can't say "official"/],
  'user names': [(d) => { d.author.github = '../evil'; }, /author\.github: .* isn't a GitHub user name/],
  'the built-in environment': [(d) => { d.environment[0].name = 'PINEPODS_TOKEN'; }, /is set for every plugin/],
  'environment names': [(d) => { d.environment[0].name = 'A: B'; }, /must be capital letters/],
  'secrets with a default': [(d) => { d.environment[1].default = 'x'; }, /a secret can't have a default/],
  'flags': [(d) => { d.environment[0].required = 'yes'; }, /required: must be true or false/],
  'impossible dates': [(d) => { d.added = '2026-02-30'; }, /added: "2026-02-30" isn't a date/],
  'dates in the future': [(d) => { d.updated = '2199-01-01'; }, /updated: 2199-01-01 is in the future/],
  'updates before the start': [(d) => { d.updated = '2026-01-01'; }, /updated: can't be before added/],
  'keywords': [(d) => { d.keywords = 'audio'; }, /keywords: must be a list/],
  'screenshots without a text': [(d) => { delete d.screenshots[0].alt; }, /screenshots\[0\]\.alt: must say/],
  'screenshots elsewhere': [(d) => { d.screenshots[0].file = '../icon.png'; }, /must be the name of a \.png or \.webp/],
  'screenshots that are missing': [(d) => { d.screenshots[0].file = 'gone.png'; }, /gone\.png: is missing/],
  'screenshots that are not listed': [(d) => { d.screenshots.pop(); }, /phone\.webp: isn't listed/],
  'too many screenshots': [(d) => { d.screenshots = Array(7).fill(d.screenshots[0]); }, /at most 6/],
};
for (const [name, [change, pattern]] of Object.entries(BAD_FIELDS)) {
  test(`refused: ${name}`, () => refuses(change, pattern));
}

const BAD_COMPOSE = [
  [{ privileged: true }, /privileged: isn't allowed/],
  [{ cap_add: ['SYS_ADMIN'] }, /cap_add: isn't allowed/],
  [{ security_opt: ['seccomp:unconfined'] }, /security_opt: can only be \["no-new-privileges:true"\]/],
  [{ security_opt: ['no-new-privileges:true', 'apparmor:unconfined'] }, /security_opt: can only be/],
  [{ security_opt: 'no-new-privileges:true' }, /security_opt: can only be/],
  [{ cap_drop: ['NET_RAW'] }, /cap_drop: can only be \["ALL"\]/],
  [{ read_only: false }, /read_only: can only be true/],
  [{ read_only: 'true' }, /read_only: can only be true/],
  [{ tmpfs: '/tmp' }, /tmpfs: must be a list/],
  ...['/', 'tmp', '/tmp/../etc', '/tmp:exec', '/tmp/', '/a b'].map((folder) => [{ tmpfs: [folder] }, /tmpfs\[0\]: /]),
  [{ command: 'sh' }, /command: isn't a known field/],
  [{ volumes: ['/var/run/docker.sock:/var/run/docker.sock'] }, /Docker socket isn't allowed/],
  [{ volumes: ['/run/user/1000/podman/podman.sock:/x.sock'] }, /Docker socket isn't allowed/],
  ...['/', '/etc', '/var/run', '/root/.ssh', '/home/me', '/proc', '/mnt', '/srv/../etc', '/srv//x', '~/x', '../x', './../x', './', '.', 'C'].map((source) => [
    { volumes: [`${source}:/data${source === 'C' ? '/../..' : ''}`] },
    /isn't allowed\. Use a named volume|must say where it goes/,
  ]),
  [{ volumes: ['${HOME}/.ssh:/data'] }, /\$variables/],
  [{ volumes: ['data'] }, /must say where it goes/],
  [{ volumes: ['data:/data:ro:rw'] }, /may only end in/],
  [{ volumes: ['/etc/localtime:/etc/localtime'] }, /must end in :ro/],
  [{ volumes: [{ type: 'bind', source: '/', target: '/x' }] }, /must be text/],
  [{ devices: ['/dev/sda:/dev/sda'] }, /isn't a device a plugin may use/],
  [{ devices: ['/dev/snd/../mem:/dev/mem'] }, /isn't a device a plugin may use/],
  [{ devices: ['/dev/snd:/etc'] }, /must look like/],
  [{ ports: ['80'] }, /must look like/],
  [{ ports: ['99999:80'] }, /must look like/],
  [{ network_mode: 'container:pinepods' }, /isn't one of: host, bridge/],
  [{ network_mode: 'host', ports: ['80:80'] }, /don't do anything with network_mode: host/],
  [{ group_add: ['docker'] }, /isn't allowed/],
  [{ group_add: ['0'] }, /isn't allowed/],
];
for (const [extra, pattern] of BAD_COMPOSE) {
  test(`refused: compose_extra ${JSON.stringify(extra)}`, () => refuses((d) => { d.compose_extra = extra; }, pattern));
}

test('ordinary needs are allowed', async () => {
  assert.deepEqual(await problems((d) => {
    d.compose_extra = {
      volumes: ['data:/data', './data:/data2:ro', '/srv/music:/music', '/etc/localtime:/etc/localtime:ro', '/run/user/1000/pulse:/pulse'],
      devices: ['/dev/snd', '/dev/dri/renderD128:/dev/dri/renderD128:rw', '/dev/ttyUSB0:/dev/ttyUSB0'],
      ports: ['8080:80', '127.0.0.1:5353:5353/udp'],
      group_add: ['audio', '29'],
    };
  }), []);
});

test('refused: YAML that is broken, empty or uses types', async () => {
  await refuses(() => 'id: a\nname: b: c\n', /plugin\.yml:2: can't be read/);
  await refuses(() => 'id: a\nid: b\n', /duplicated mapping key/);
  await refuses(() => '', /is empty/);
  await refuses(() => '- a', /must be a list of fields/);
  await refuses(() => 'id: !!js/function "x"', /can't be read/);
});

test('refused: files that are missing, foreign, disguised or links', async () => {
  const icon = (dir) => path.join(dir, 'icon.png');
  await refuses((d, dir) => { fs.rmSync(icon(dir)); }, /icon\.png: is missing/);
  await refuses((d, dir) => { fs.rmSync(path.join(dir, 'README.md')); }, /README\.md: is missing/);
  await refuses((d, dir) => { fs.writeFileSync(path.join(dir, 'install.sh'), ''); }, /install\.sh: doesn't belong here/);
  await refuses((d, dir) => { fs.writeFileSync(icon(dir), '<svg onload="alert(1)"/>'); }, /isn't a PNG picture/);
  await refuses((d, dir) => { fs.copyFileSync(path.join(dir, 'screenshots/phone.webp'), icon(dir)); }, /isn't a PNG picture/);
  await refuses((d, dir) => { fs.copyFileSync(path.join(dir, 'screenshots/phone.webp'), path.join(dir, 'screenshots/devices.png')); }, /devices\.png: isn't a PNG/);
  await refuses((d, dir) => { fs.copyFileSync(path.join(dir, 'screenshots/devices.png'), icon(dir)); }, /it must be square/);
  await refuses((d, dir) => { fs.appendFileSync(icon(dir), '<script>'); }, /isn't a PNG picture, or it is damaged/);
  await refuses((d, dir) => { fs.writeFileSync(icon(dir), Buffer.alloc(201 * 1024)); }, /is 201 KB; at most 200 KB fit/);
  await refuses((d, dir) => {
    fs.rmSync(path.join(dir, 'README.md'));
    fs.symlinkSync('/etc/hosts', path.join(dir, 'README.md'));
  }, /README\.md: must be an ordinary file, not a link/);
});

test('refused: folder names, loose files and names that are taken', async () => {
  await refuses(() => {}, /must be 3 to 40 characters/, 'Bad_Name');
  await refuses(() => {}, /is used by a page of the store/, 'submit');
  const root = entry();
  fs.writeFileSync(path.join(root, 'notes.txt'), '');
  fs.cpSync(path.join(root, 'example-speaker'), path.join(root, 'zz-copy'), { recursive: true });
  const copy = path.join(root, 'zz-copy/plugin.yml');
  fs.writeFileSync(copy, fs.readFileSync(copy, 'utf8').replace('id: example-speaker', 'id: zz-copy'));
  const found = (await readEntries(root)).errors.map(formatError);
  assert.equal(found.length, 2);
  assert.match(found[0], /notes\.txt: doesn't belong here/);
  assert.match(found[1], /name: "Example Speaker" is already used by plugins\/example-speaker/);
});

test('refused in a README', async () => {
  const cases = {
    '<script>alert(1)</script>': /:1: HTML isn't allowed/,
    'a\n\nb <img src=x onerror=alert(1)>': /:3: HTML isn't allowed/,
    '<!-- hidden -->': /HTML isn't allowed/,
    '<Install token="x" />': /HTML isn't allowed/,
    '![x](https://example.com/track.png)': /images aren't shown/,
    '![x][y]\n\n[y]: https://example.com/a.png': /images aren't shown/,
    '[x](javascript:alert(1))': /must be a full address/,
    '[x](JaVaScRiPt:alert(1))': /must be a full address/,
    '[x](data:text/html,hi)': /must be a full address/,
    '[x](./setup.md)': /must be a full address/,
    '[x][y]\n\n[y]: javascript:alert(1)': /must be a full address/,
    '<javascript:alert(1)>': /must be a full address/,
    'x \u202e y': /change the direction of text/,
    '# Example Speaker': /describe the plugin/,
  };
  for (const [text, pattern] of Object.entries(cases)) {
    await refuses((d, dir) => { fs.writeFileSync(path.join(dir, 'README.md'), text); }, pattern);
  }
});

test('MDX in a README is only text', async () => {
  const { tree, errors } = await parseReadme("import x from 'fs'\n\n{process.env.HOME}\n\nexport const a = 1", 'x');
  assert.deepEqual(errors, []);
  assert.deepEqual(tree.map((n) => n.c[0].v), ["import x from 'fs'", '{process.env.HOME}', 'export const a = 1']);
});

test('a README keeps its links, lists and code', async () => {
  const { tree } = await parseReadme('[a](http://example.com) me@example.com\n\n```sh meta=<b>\n<b>\n```\n\n- [x] c', 'x');
  assert.deepEqual(tree, [
    { t: 'p', c: [
      { t: 'a', href: 'http://example.com/', c: [{ t: 'text', v: 'a' }] },
      { t: 'text', v: ' ' },
      { t: 'text', v: 'me@example.com' },
    ] },
    { t: 'pre', lang: 'sh', v: '<b>' },
    { t: 'ul', start: undefined, c: [{ t: 'li', checked: true, c: [{ t: 'text', v: 'c' }] }] },
  ]);
});

test('the compose file says what the entry says, whatever is in it', async () => {
  const { entries } = await readEntries(FIXTURES);
  const speaker = entries.find((e) => e.id === 'example-speaker');
  const file = yaml.load(composeFile(speaker));
  assert.deepEqual(file, {
    services: {
      'example-speaker': {
        image: 'ghcr.io/test-author/example-speaker:1.2.0',
        restart: 'unless-stopped',
        environment: {
          PINEPODS_URL: 'https://pinepods.example.com',
          PINEPODS_TOKEN: 'paste-the-token-here',
          SPEAKER_NAME: 'Living room',
          SPEAKER_KEY: 'fill-this-in',
        },
        network_mode: 'host',
        devices: ['/dev/snd:/dev/snd'],
        group_add: ['audio'],
        volumes: ['speaker-data:/data', './config:/config:ro'],
      },
    },
    volumes: { 'speaker-data': null },
  });
  const secret = yaml.load(composeFile(speaker, { secretFile: true }));
  assert.equal(secret.services['example-speaker'].environment.PINEPODS_TOKEN, undefined);
  assert.equal(secret.services['example-speaker'].environment.PINEPODS_TOKEN_FILE, '/run/secrets/pinepods_token');
  assert.deepEqual(secret.services['example-speaker'].secrets, ['pinepods_token']);
  assert.deepEqual(secret.secrets, { pinepods_token: { file: './pinepods_token.txt' } });

  const nasty = ['yes', '0o17', '1e3', 'null', '~', '# x', 'a: b', '- a', '"', "'", '\\', '\\n', '{a}', '*a', '&a', '!!int 3', '%', '@', '`', '|', '>', 'a #b', '\u0085', '\u2028', '\ufeff', 'é 🎧', 'a\nb: c', '\t'];
  for (const value of nasty) {
    const text = composeFile({ id: '123', image: 'x', environment: [{ name: 'A', default: value }], compose_extra: { volumes: ['null:/x'] } });
    const parsed = yaml.load(text);
    assert.equal(parsed.services['123'].environment.A, value);
    assert.deepEqual(Object.keys(parsed.services['123']), ['image', 'restart', 'environment', 'volumes']);
    assert.deepEqual(Object.keys(parsed.volumes), ['null']);
  }
  // Compose turns $$ back into $.
  const dollars = composeFile({ id: 'x', image: 'x', environment: [{ name: 'A', default: '${HOME} $5' }] });
  assert.equal(yaml.load(dollars).services.x.environment.A, '$${HOME} $$5');
});

test('hardening is allowed and ends up in the compose file', async () => {
  const hardening = { read_only: true, tmpfs: ['/tmp', '/var/cache/app'], cap_drop: ['ALL'], security_opt: ['no-new-privileges:true'] };
  const { entries, errors } = await readEntries(entry((d) => { Object.assign(d.compose_extra, hardening); }));
  assert.deepEqual(errors, []);
  for (const secretFile of [false, true]) {
    const service = yaml.load(composeFile(entries[0], { secretFile })).services['example-speaker'];
    for (const [key, value] of Object.entries(hardening)) assert.deepEqual(service[key], value);
  }
});

// JSX drops the line break after a tag, so the words around it stick together.
test('inline tags at the end of a line are followed by a space', () => {
  const dir = path.join(__dirname, '../../components/PluginStore');
  for (const name of fs.readdirSync(dir).filter((n) => n.endsWith('.js'))) {
    const stuck = fs.readFileSync(path.join(dir, name), 'utf8')
      .match(/(<\/(strong|code|em|a|Link)>\n *[\w(]|^ +[A-Z(][^\n{}=;]*[\w,.:]\n *<(strong|code|em|a|Link)[ >]).*/gm);
    assert.equal(stuck, null, `${name}: ${stuck}`);
  }
});

test('image sizes', () => {
  assert.deepEqual(readImage(fs.readFileSync(path.join(GOOD, 'icon.png'))), { type: 'png', width: 256, height: 256 });
  assert.equal(readImage(fs.readFileSync(path.join(GOOD, 'screenshots/phone.webp'))).width, 400);
  assert.equal(readImage(Buffer.from('GIF89a')), null);
  assert.equal(readImage(Buffer.alloc(0)), null);
});

test('the command fails with a list of what to fix', () => {
  const run = (root) => spawnSync(process.execPath, [path.join(__dirname, '../check.js'), root], { encoding: 'utf8' });
  const good = run(FIXTURES);
  assert.equal(good.status, 0);
  assert.match(good.stdout, /Everything is fine/);
  const bad = run(entry((d) => { d.license = 'none'; }));
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /failed {2}plugins\/example-speaker\n {2}- plugins\/example-speaker\/plugin\.yml {2}license: /);
  assert.match(bad.stdout, /1 problem to fix/);
});
