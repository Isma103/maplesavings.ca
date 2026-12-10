// Comparing two screenshots pixel by pixel, for the tracker test's "same picture" (e2e/track.spec.ts). Playwright's
// screenshots are 8-bit RGB or RGBA PNGs, never interlaced; this reads exactly those (and throws on anything else),
// so the test depends on no PNG package and on nothing internal to Playwright.
import { inflateSync } from 'node:zlib';

export interface Pixels { width: number; height: number; channels: number; data: Uint8Array }

/** The pixels of an 8-bit, non-interlaced RGB or RGBA PNG. */
export function decodePng(png: Uint8Array): Pixels {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  if (view.getUint32(0) !== 0x89504e47) throw new Error('not a PNG');
  let at = 8, width = 0, height = 0, channels = 0;
  const idat: Uint8Array[] = [];
  while (at < png.length) {
    const len = view.getUint32(at);
    const type = String.fromCharCode(png[at + 4], png[at + 5], png[at + 6], png[at + 7]);
    const body = png.subarray(at + 8, at + 8 + len);
    if (type === 'IHDR') {
      width = view.getUint32(at + 8); height = view.getUint32(at + 12);
      const [depth, colour, , , interlace] = body.subarray(8, 13);
      if (depth !== 8 || interlace !== 0 || (colour !== 2 && colour !== 6)) throw new Error(`PNG kind not read here (depth ${depth}, colour ${colour}, interlace ${interlace})`);
      channels = colour === 6 ? 4 : 3;
    } else if (type === 'IDAT') idat.push(body);
    else if (type === 'IEND') break;
    at += 12 + len;
  }
  const joined = new Uint8Array(idat.reduce((n, c) => n + c.length, 0));
  idat.reduce((o, c) => (joined.set(c, o), o + c.length), 0);
  const raw = inflateSync(joined);
  const stride = width * channels;
  const data = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1, row = y * stride, prev = row - stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? data[row + x - channels] : 0;
      const b = y > 0 ? data[prev + x] : 0;
      const c = y > 0 && x >= channels ? data[prev + x - channels] : 0;
      let v = raw[src + x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      data[row + x] = v & 0xff;
    }
  }
  return { width, height, channels, data };
}

/** How two screenshots differ: the pixels whose colour changed at all, as a count and a share of the picture, the
 *  largest change in one channel (0 to 255), and the box around them. Pictures of different sizes differ entirely. */
export function pixelDiff(x: Uint8Array, y: Uint8Array) {
  if (x.length === y.length && x.every((v, i) => v === y[i])) return { sameSize: true, changed: 0, ratio: 0, maxDelta: 0, box: null as null | { x0: number; y0: number; x1: number; y1: number } };
  const a = decodePng(x), b = decodePng(y);
  if (a.width !== b.width || a.height !== b.height || a.channels !== b.channels) return { sameSize: false, changed: Infinity, ratio: 1, maxDelta: 255, box: null };
  let changed = 0, maxDelta = 0, x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  const n = a.channels;
  for (let p = 0, i = 0; p < a.width * a.height; p++, i += n) {
    let d = 0;
    for (let k = 0; k < n; k++) d = Math.max(d, Math.abs(a.data[i + k] - b.data[i + k]));
    if (d === 0) continue;
    changed++; maxDelta = Math.max(maxDelta, d);
    const px = p % a.width, py = (p - px) / a.width;
    x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
  }
  return { sameSize: true, changed, ratio: changed / (a.width * a.height), maxDelta, box: changed ? { x0, y0, x1, y1 } : null };
}
