const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const size = 512;
const pixels = Buffer.alloc(size * size * 4);
const color = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const rgba = (hex, alpha = 255) => [...color(hex), alpha];
const put = (x, y, c) => { if (x < 0 || y < 0 || x >= size || y >= size) return; const i = (Math.floor(y) * size + Math.floor(x)) * 4; pixels.set(c, i); };
const poly = (points, fill) => {
  const c = rgba(fill); const ys = points.map((p) => p[1]); const xs = points.map((p) => p[0]);
  for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(size - 1, Math.ceil(Math.max(...ys))); y++) {
    const nodes = [];
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i], [xj, yj] = points[j];
      if ((yi < y && yj >= y) || (yj < y && yi >= y)) nodes.push(xi + ((y - yi) / (yj - yi)) * (xj - xi));
    }
    nodes.sort((a, b) => a - b);
    for (let i = 0; i < nodes.length; i += 2) for (let x = Math.max(0, Math.floor(nodes[i])); x <= Math.min(size - 1, Math.ceil(nodes[i + 1])); x++) put(x, y, c);
  }
};
const line = (x1, y1, x2, y2, width, fill) => {
  const c = rgba(fill); const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 1.4); const r = width / 2;
  for (let i = 0; i <= steps; i++) { const t = i / steps, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) if ((xx - x) ** 2 + (yy - y) ** 2 <= r * r) put(xx, yy, c); }
};
const circle = (cx, cy, r, fill) => { const c = rgba(fill); for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) put(x, y, c); };
for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const t = y / size; put(x, y, rgba(t < 0.55 ? '#13272a' : '#0b171b')); }
// Broken hex frame and a faceted host mask.
line(104, 98, 207, 45, 3, '#55766b'); line(207, 45, 305, 62, 3, '#55766b'); line(305, 62, 402, 134, 3, '#55766b');
line(402, 134, 431, 302, 3, '#55766b'); line(431, 302, 352, 405, 3, '#55766b'); line(352, 405, 186, 443, 3, '#55766b'); line(186, 443, 92, 355, 3, '#55766b'); line(92, 355, 72, 210, 3, '#55766b'); line(72, 210, 104, 98, 3, '#55766b');
poly([[164,173],[205,101],[234,167],[275,122],[313,175],[342,264],[311,365],[252,407],[174,366],[143,270]], '#74877b');
poly([[164,173],[205,101],[234,167],[238,306],[174,366],[143,270]], '#9baa90');
poly([[238,306],[342,264],[311,365],[252,407],[174,366]], '#586a61');
poly([[181,187],[200,146],[219,178],[213,208]], '#52675e'); poly([[286,167],[312,132],[319,191],[302,209]], '#52675e');
poly([[175,225],[242,213],[253,270],[174,280]], '#273634'); poly([[252,213],[320,203],[327,258],[253,270]], '#1c2b2b');
circle(205, 246, 8, '#e38c71'); circle(291, 238, 8, '#e38c71'); circle(205, 246, 3, '#ffe0ad'); circle(291, 238, 3, '#ffe0ad');
poly([[210,309],[241,292],[260,311],[288,288],[307,307],[281,338],[237,346]], '#d1cdb6');
line(224, 317, 277, 310, 3, '#65756b'); line(242, 328, 268, 324, 3, '#65756b');
poly([[215,351],[254,365],[295,347],[278,389],[248,405],[224,388]], '#485a54');
line(95, 461, 412, 461, 2, '#49645b');
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c >>> 0; }
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const name = Buffer.from(type); const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const sum = Buffer.alloc(4); sum.writeUInt32BE(crc32(Buffer.concat([name, data]))); return Buffer.concat([len, name, data, sum]); };
const raw = Buffer.alloc(size * (size * 4 + 1));
for (let y = 0; y < size; y++) { const row = y * (size * 4 + 1); raw[row] = 0; pixels.copy(raw, row + 1, y * size * 4, (y + 1) * size * 4); }
const header = Buffer.alloc(13); header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6;
const png = Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
const assets = path.join(__dirname, '..', 'assets');
for (const name of ['icon.png', 'android-icon-foreground.png', 'splash-icon.png']) fs.writeFileSync(path.join(assets, name), png);
console.log('Generated Cold Bite icon assets.');
