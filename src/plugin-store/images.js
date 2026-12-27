// Reads the type and size of a PNG or WebP from its contents, never from its name.

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function readPng(buf) {
  if (buf.length < 45 || buf.toString('latin1', 12, 16) !== 'IHDR') return null;
  const size = { type: 'png', width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  // Walk the chunks: a cut-off file, or one with something else behind it, isn't accepted.
  let at = 8;
  while (at + 12 <= buf.length) {
    const type = buf.toString('latin1', at + 4, at + 8);
    at += 12 + buf.readUInt32BE(at);
    if (type === 'IEND') return at === buf.length ? size : null;
  }
  return null;
}

function readWebp(buf) {
  if (buf.length < 30 || buf.readUInt32LE(4) + 8 !== buf.length) return null;
  const kind = buf.toString('latin1', 12, 16);
  if (kind === 'VP8X') {
    return { type: 'webp', width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  }
  if (kind === 'VP8L' && buf[20] === 0x2f) {
    const bits = buf.readUInt32LE(21);
    return { type: 'webp', width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  if (kind === 'VP8 ' && buf.readUIntBE(23, 3) === 0x9d012a) {
    return {
      type: 'webp',
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    };
  }
  return null;
}

function readImage(buf) {
  if (buf.subarray(0, 8).equals(PNG)) return readPng(buf);
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') {
    return readWebp(buf);
  }
  return null;
}

module.exports = { readImage };
