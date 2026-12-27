// Turns an entry's README into a small tree of known nodes, which the page draws with React.
// It's written by strangers: no HTML is ever produced, and anything not listed here is refused.

const LANGUAGE = /^[a-z0-9+#-]{1,20}$/i;

let parser;
async function loadParser() {
  if (!parser) {
    const [{ fromMarkdown }, { gfm }, { gfmFromMarkdown }] = await Promise.all([
      import('mdast-util-from-markdown'),
      import('micromark-extension-gfm'),
      import('mdast-util-gfm'),
    ]);
    parser = (text) =>
      fromMarkdown(text, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });
  }
  return parser;
}

function webLink(href) {
  try {
    const url = new URL(href);
    const web = url.protocol === 'https:' || url.protocol === 'http:';
    return web && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function plainText(node) {
  if (typeof node.value === 'string') return node.value;
  return (node.children || []).map(plainText).join('');
}

/** Returns { tree, errors: [{ line, message }] }. */
async function parseReadme(text, name) {
  const root = (await loadParser())(text);
  const errors = [];
  const fail = (node, message) => errors.push({ line: node.position?.start.line, message });

  const definitions = new Map();
  (function collect(node) {
    if (node.type === 'definition' && !definitions.has(node.identifier)) {
      definitions.set(node.identifier, node.url);
    }
    (node.children || []).forEach(collect);
  })(root);

  const children = (node) => node.children.map(convert).filter(Boolean);

  const link = (node, href) => {
    // A bare e-mail address in the text is made a link by the parser; it stays text.
    if (/^mailto:/i.test(href) && href.slice(7) === plainText(node)) {
      return { t: 'text', v: plainText(node) };
    }
    const url = webLink(href);
    if (!url) {
      fail(node, `the link to ${JSON.stringify(href)} must be a full address starting with https://`);
      return null;
    }
    return { t: 'a', href: url, c: children(node) };
  };

  function convert(node) {
    switch (node.type) {
      case 'text':
        return { t: 'text', v: node.value };
      case 'paragraph':
        return { t: 'p', c: children(node) };
      case 'heading':
        return { t: 'h', level: node.depth, c: children(node) };
      case 'emphasis':
        return { t: 'em', c: children(node) };
      case 'strong':
        return { t: 'strong', c: children(node) };
      case 'delete':
        return { t: 'del', c: children(node) };
      case 'inlineCode':
        return { t: 'code', v: node.value };
      case 'code':
        return { t: 'pre', lang: LANGUAGE.test(node.lang || '') ? node.lang.toLowerCase() : 'text', v: node.value };
      case 'blockquote':
        return { t: 'quote', c: children(node) };
      case 'break':
        return { t: 'br' };
      case 'thematicBreak':
        return { t: 'hr' };
      case 'list':
        return { t: node.ordered ? 'ol' : 'ul', start: node.ordered ? node.start ?? 1 : undefined, c: children(node) };
      case 'listItem':
        return {
          t: 'li',
          checked: typeof node.checked === 'boolean' ? node.checked : undefined,
          // A tight list has no paragraphs in its items.
          c: node.spread
            ? children(node)
            : node.children.flatMap((c) => (c.type === 'paragraph' ? children(c) : [convert(c)])).filter(Boolean),
        };
      case 'table':
        return {
          t: 'table',
          align: node.align.map((a) => a || null),
          rows: node.children.map((row) => row.children.map(children)),
        };
      case 'link':
        return link(node, node.url);
      case 'linkReference':
        return link(node, definitions.get(node.identifier) || '');
      case 'definition':
        return null;
      case 'image':
      case 'imageReference':
        fail(node, 'images aren\'t shown in the README. Put the picture in screenshots/ and list it in plugin.yml');
        return null;
      case 'html':
        fail(
          node,
          `HTML isn't allowed: ${JSON.stringify(node.value.split('\n')[0].slice(0, 60))}. ` +
            'Use Markdown, or put `backticks` around it if it is meant to be read',
        );
        return null;
      case 'footnoteReference':
      case 'footnoteDefinition':
        fail(node, "footnotes aren't supported");
        return null;
      default:
        fail(node, `${node.type} isn't supported`);
        return null;
    }
  }

  // The page already has the plugin's name as its title.
  const [first] = root.children;
  if (first?.type === 'heading' && first.depth === 1 && plainText(first).trim().toLowerCase() === String(name).toLowerCase()) {
    root.children.shift();
  }
  const tree = children(root);
  if (!errors.length && !tree.length) errors.push({ message: 'describe the plugin: what it does, and what someone needs to use it' });
  return { tree, errors };
}

module.exports = { parseReadme };
