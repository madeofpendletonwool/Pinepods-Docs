// Builds the Docker Compose file shown on a plugin's page.

const TOKEN_PLACEHOLDER = 'paste-the-token-here';
const URL_PLACEHOLDER = 'https://pinepods.example.com';
const VALUE_PLACEHOLDER = 'fill-this-in';

// A JSON string is also a YAML double-quoted one. YAML additionally treats a few characters that
// JSON leaves alone as line breaks or as unprintable, so everything outside plain text is escaped.
function quote(value) {
  return JSON.stringify(String(value)).replace(
    /[\u007f-\u00a0\u2028\u2029\ufeff\ufffe\uffff]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}

// Compose replaces $NAME in values; $$ is a plain dollar sign.
const composeValue = (value) => quote(String(value).replace(/\$/g, '$$$$'));

const isNamedVolume = (volume) => /^[a-z0-9]/i.test(volume);

function composeFile(entry, { secretFile = false } = {}) {
  const extra = entry.compose_extra || {};
  const lines = [
    'services:',
    `  ${quoteKey(entry.id)}:`,
    `    image: ${quote(entry.image)}`,
    '    restart: unless-stopped',
    '    environment:',
    `      PINEPODS_URL: ${quote(URL_PLACEHOLDER)}  # not localhost`,
  ];
  if (secretFile) lines.push('      PINEPODS_TOKEN_FILE: "/run/secrets/pinepods_token"');
  else lines.push(`      PINEPODS_TOKEN: ${quote(TOKEN_PLACEHOLDER)}  # from step 2`);
  for (const env of entry.environment || []) {
    if (env.default) lines.push(`      ${env.name}: ${composeValue(env.default)}`);
    else if (env.required) lines.push(`      ${env.name}: ${quote(VALUE_PLACEHOLDER)}  # needed`);
  }
  if (secretFile) lines.push('    secrets:', '      - pinepods_token');
  if (extra.network_mode) lines.push(`    network_mode: ${quote(extra.network_mode)}`);
  for (const key of ['ports', 'devices', 'group_add', 'volumes']) {
    if (extra[key]?.length) {
      lines.push(`    ${key}:`, ...extra[key].map((value) => `      - ${composeValue(value)}`));
    }
  }
  if (extra.read_only) lines.push('    read_only: true');
  for (const key of ['tmpfs', 'cap_drop', 'security_opt']) {
    if (extra[key]?.length) lines.push(`    ${key}: [${extra[key].map(composeValue).join(', ')}]`);
  }
  const named = [...new Set((extra.volumes || []).filter(isNamedVolume).map((v) => v.split(':')[0]))];
  if (named.length) lines.push('', 'volumes:', ...named.map((v) => `  ${quoteKey(v)}:`));
  if (secretFile) {
    lines.push('', 'secrets:', '  pinepods_token:', '    file: "./pinepods_token.txt"');
  }
  return lines.join('\n');
}

// A name such as 123, 1e5, null or yes would otherwise not be read as text.
function quoteKey(key) {
  return /^[a-z][a-z0-9_.-]*$/i.test(key) && !/^(y|n|yes|no|on|off|true|false|null)$/i.test(key) ? key : quote(key);
}

module.exports = { composeFile, isNamedVolume, TOKEN_PLACEHOLDER };
