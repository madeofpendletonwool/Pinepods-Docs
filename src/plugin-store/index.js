// Docusaurus plugin: turns the folders in plugins/ into /plugins and /plugins/<id>.

const fs = require('fs');
const path = require('path');
const rules = require('./rules');
const { readEntries, formatError } = require('./validate');
const { composeFile, isNamedVolume } = require('./compose');

// What compose_extra opens up on the computer the plugin runs on, in plain words.
function hostAccess(extra = {}) {
  const access = [];
  const device = (value) => {
    const name = value.split(':')[0];
    if (name.startsWith('/dev/snd')) return `The sound card (${name})`;
    if (name.startsWith('/dev/dri')) return `The graphics card (${name})`;
    if (name.startsWith('/dev/video')) return `A camera or video device (${name})`;
    return `The device ${name}`;
  };
  if (extra.network_mode === 'host') {
    access.push("Your network, directly: it shares the computer's own connection, usually to find devices nearby");
  }
  (extra.devices || []).forEach((d) => access.push(device(d)));
  (extra.volumes || [])
    .filter((v) => !isNamedVolume(v))
    .forEach((v) => {
      const [source, , mode = ''] = v.split(':');
      access.push(`${mode.includes('ro') ? 'Reads' : 'Reads and changes'} ${source}`);
    });
  if (extra.ports) access.push(`Other devices can reach it on ${extra.ports.length === 1 ? 'port' : 'ports'} ${extra.ports.map((p) => p.replace(/^(.*):\d+(\/\w+)?$/, '$1$2')).join(', ')}`);
  return access;
}

// A module, not JSON, so that webpack adds the pictures to the build.
function pageModule(data, images) {
  const names = Object.keys(images);
  return [
    ...names.map((name) => `import ${name} from ${JSON.stringify(images[name])};`),
    `export default {...${JSON.stringify(data)}, images: {${names.join(', ')}}};`,
  ].join('\n');
}

module.exports = function pluginStore(context) {
  const { siteDir, baseUrl } = context;
  const fixtures = process.env.PLUGIN_STORE_FIXTURES === '1';
  const root = fixtures ? path.join(__dirname, 'test/fixtures') : path.join(siteDir, 'plugins');

  return {
    name: 'plugin-store',

    getPathsToWatch() {
      return [`${root}/**/*`];
    },

    async loadContent() {
      if (fixtures) console.warn('[plugin-store] Showing made-up test entries. Not for a real build.');
      const { entries, errors } = await readEntries(root);
      if (errors.length) {
        throw new Error(`The plugin entries have problems (npm run check-plugins):\n${errors.map((e) => `  - ${formatError(e)}`).join('\n')}`);
      }
      return entries;
    },

    async contentLoaded({ content: entries, actions }) {
      const { addRoute, createData, setGlobalData } = actions;
      const [latest] = JSON.parse(fs.readFileSync(path.join(siteDir, 'versions.json'), 'utf8'));
      const documented = fs.existsSync(path.join(siteDir, 'versioned_docs', `version-${latest}`, 'plugins/index.md'));

      setGlobalData({
        needs: rules.FIRST_VERSION,
        released: rules.compareVersions(latest, rules.FIRST_VERSION) >= 0,
        docs: documented ? '/docs/plugins/' : '/docs/next/plugins/',
      });

      const cards = entries.map(({ id, name, tagline, category, author, official, keywords, added, updated }) => ({
        id, name, tagline, category, author: author.name, official, keywords: keywords || [], added, updated,
      }));
      const icons = Object.fromEntries(entries.map((e, i) => [`icon${i}`, e.icon.file]));
      addRoute({
        path: `${baseUrl}plugins`,
        component: '@site/src/components/PluginStore/StorePage.js',
        modules: { catalog: await createData('catalog.js', pageModule({ cards }, icons)) },
        exact: true,
      });

      for (const entry of entries) {
        const { icon, screenshots, compose_extra: extra, ...rest } = entry;
        const data = {
          ...rest,
          screenshots: screenshots.map(({ width, height, alt }) => ({ width, height, alt })),
          released: rules.compareVersions(latest, entry.min_pinepods) >= 0,
          access: hostAccess(extra),
          compose: composeFile(entry),
          composeSecret: composeFile(entry, { secretFile: true }),
        };
        const images = { icon: icon.file };
        screenshots.forEach((shot, i) => {
          images[`shot${i}`] = shot.file;
        });
        addRoute({
          path: `${baseUrl}plugins/${entry.id}`,
          component: '@site/src/components/PluginStore/DetailPage.js',
          modules: { plugin: await createData(`${entry.id}.js`, pageModule(data, images)) },
          exact: true,
        });
      }
    },
  };
};
