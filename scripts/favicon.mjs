#!/usr/bin/env node
// Taylor favicon: writes icon.svg (with dark-mode variant), manifest.webmanifest
// and, if `sharp` is installed in the project, favicon.ico + app PNGs.
//
// Usage:
//   node favicon.mjs --out public --text "A" --bg "#0f766e" [--fg "#fff"]
//   node favicon.mjs --out public --from logo.svg [--bg "#0f766e"]
//
// Options:
//   --out <dir>          project public folder (required)
//   --text <chars>       1–2 characters for the icon (without --from)
//   --from <file.svg>    use an existing SVG as the symbol
//   --bg <color>         background color (brand color). Required with --text unless --transparent
//   --fg <color>         glyph color. Default: black or white by contrast
//   --radius <0-50>      background corner radius as % of side. Default 22
//   --font <family>      glyph font. Default: system-ui stack
//   --weight <n>         font weight. Default 700
//   --transparent        no background; glyph switches color in dark mode
//   --dark-fg <color>    glyph color in dark mode with --transparent. Default #fff
//   --name <name>        app name for the manifest
//   --theme <color>      manifest theme_color. Default: --bg
//   --background <color> manifest background_color. Default #ffffff
//   --display <mode>     manifest display. Default "browser"
//   --no-manifest        skip the manifest
//   --cwd <dir>          where to resolve `sharp` from. Default: current directory

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

function parse(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) o[key] = true;
    else { o[key] = next; i++; }
  }
  return o;
}

const opt = parse(process.argv.slice(2));
if (!opt.out || (!opt.text && !opt.from)) {
  console.error('Usage: node favicon.mjs --out <dir> (--text "A" --bg "#hex" | --from logo.svg) [options]');
  process.exit(1);
}
if (opt.text && !opt.bg && !opt.transparent) {
  console.error('Pass --bg with the brand color (or --transparent).');
  process.exit(1);
}

const out = path.resolve(opt.out);
fs.mkdirSync(out, { recursive: true });

const radius = Math.max(0, Math.min(50, Number(opt.radius ?? 22)));
const bg = typeof opt.bg === 'string' ? opt.bg : null;

function hexToRgb(hex) {
  let h = String(hex).trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function luminance([r, g, b]) {
  const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
function autoFg(bgHex) {
  const rgb = hexToRgb(bgHex);
  if (!rgb) return '#ffffff';
  return contrast(rgb, [255, 255, 255]) >= contrast(rgb, [17, 17, 17]) ? '#ffffff' : '#111111';
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const transparent = Boolean(opt.transparent) || !bg;
const fg = typeof opt.fg === 'string' ? opt.fg : (bg && !opt.transparent ? autoFg(bg) : '#111111');
const darkFg = typeof opt['dark-fg'] === 'string' ? opt['dark-fg'] : '#ffffff';
if (!transparent && hexToRgb(bg) && hexToRgb(fg)) {
  const c = contrast(hexToRgb(bg), hexToRgb(fg));
  if (c < 4.5) console.warn(`Warning: background/glyph contrast ${c.toFixed(2)}:1 (< 4.5:1).`);
}

// ---------- SVG ----------
function rect(size, { square = false } = {}) {
  if (transparent) return '';
  const r = square ? 0 : (size * radius) / 100;
  return `<rect width="${size}" height="${size}" rx="${r}" fill="${esc(bg)}"/>`;
}

function symbolFromFile(file) {
  const raw = fs.readFileSync(path.resolve(file), 'utf8');
  const vb = raw.match(/viewBox=["']([^"']+)["']/i)?.[1];
  const w = raw.match(/<svg[^>]*\swidth=["']([\d.]+)/i)?.[1];
  const h = raw.match(/<svg[^>]*\sheight=["']([\d.]+)/i)?.[1];
  const viewBox = vb ?? (w && h ? `0 0 ${w} ${h}` : '0 0 24 24');
  const inner = raw.replace(/^[\s\S]*?<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '');
  return { viewBox, inner };
}

// scale: symbol size relative to the icon (0–1)
function buildSvg({ size = 512, scale = 0.62, forRaster = false, square = false } = {}) {
  const parts = [];
  const darkAware = !forRaster && transparent;
  if (darkAware) {
    parts.push(`<style>.fg{fill:${esc(fg)}}@media (prefers-color-scheme:dark){.fg{fill:${esc(darkFg)}}}</style>`);
  }
  parts.push(rect(size, { square }));
  const box = size * scale;
  const offset = (size - box) / 2;

  if (opt.from) {
    const { viewBox, inner } = symbolFromFile(opt.from);
    parts.push(`<svg x="${offset}" y="${offset}" width="${box}" height="${box}" viewBox="${esc(viewBox)}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`);
  } else {
    const raw = String(opt.text).slice(0, 2);
    const fontSize = box * (raw.length > 1 ? 0.78 : 1.0);
    const font = esc(typeof opt.font === 'string' ? opt.font : "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif");
    const fill = darkAware ? '' : ` fill="${esc(fg)}"`;
    parts.push(`<text x="50%" y="50%" class="fg"${fill} font-family="${font}" font-weight="${esc(opt.weight ?? 700)}" font-size="${fontSize.toFixed(1)}" text-anchor="middle" dominant-baseline="central">${esc(raw)}</text>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${parts.join('')}</svg>`;
}

const written = [];
const write = (name, data) => { fs.writeFileSync(path.join(out, name), data); written.push(name); };

write('icon.svg', buildSvg());

// ---------- raster (optional, via the project's sharp) ----------
async function loadSharp() {
  const bases = [typeof opt.cwd === 'string' ? path.resolve(opt.cwd) : process.cwd(), out, path.dirname(out)];
  for (const base of bases) {
    try {
      const req = createRequire(path.join(base, 'noop.js'));
      const mod = req('sharp');
      return mod.default ?? mod;
    } catch { /* try next */ }
  }
  return null;
}

function pngToIco(pngs) {
  // ICO with PNG entries (supported since Windows Vista and by all current browsers)
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  const dir = Buffer.alloc(16 * pngs.length);
  let offset = 6 + dir.length;
  pngs.forEach(({ size, buf }, i) => {
    const o = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt8(0, o + 2); dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4); dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(buf.length, o + 8); dir.writeUInt32LE(offset, o + 12);
    offset += buf.length;
  });
  return Buffer.concat([header, dir, ...pngs.map((p) => p.buf)]);
}

const sharp = await loadSharp();
let rasterized = false;
if (sharp) {
  const opaqueBg = bg ?? (typeof opt.background === 'string' ? opt.background : '#ffffff');
  const render = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png().toBuffer();
  const flat = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).flatten({ background: opaqueBg }).png().toBuffer();

  const base = buildSvg({ forRaster: true });
  const small = buildSvg({ forRaster: true, scale: 0.72 }); // bigger symbol for 16/32/48
  const icoPngs = [];
  for (const s of [16, 32, 48]) icoPngs.push({ size: s, buf: await render(small, s) });
  write('favicon.ico', pngToIco(icoPngs));
  write('apple-touch-icon.png', await flat(buildSvg({ forRaster: true, scale: 0.56, square: true }), 180));
  write('icon-192.png', await render(base, 192));
  write('icon-512.png', await render(base, 512));
  // maskable: full square background, symbol inside the 80% safe zone
  write('icon-maskable-512.png', await flat(buildSvg({ forRaster: true, scale: 0.5, square: true }), 512));
  rasterized = true;
} else {
  console.warn('sharp not found: only icon.svg and the manifest were written. For PNG/ICO, install sharp in the project (ask the user first) and rerun, or convert icon.svg with another tool.');
}

// ---------- manifest ----------
const theme = typeof opt.theme === 'string' ? opt.theme : bg ?? '#ffffff';
if (!opt['no-manifest']) {
  const name = typeof opt.name === 'string' ? opt.name : (opt.text ? String(opt.text) : 'App');
  const icons = [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }];
  if (rasterized) {
    icons.push(
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    );
  }
  const manifest = {
    name,
    short_name: name.length > 12 ? name.slice(0, 12) : name,
    start_url: '/',
    display: typeof opt.display === 'string' ? opt.display : 'browser',
    background_color: typeof opt.background === 'string' ? opt.background : '#ffffff',
    theme_color: theme,
    icons,
  };
  write('manifest.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
}

console.log(`Written to ${out}:`);
for (const f of written) console.log(`  - ${f}`);
const headLines = [
  rasterized && '<link rel="icon" href="/favicon.ico" sizes="32x32">',
  '<link rel="icon" href="/icon.svg" type="image/svg+xml">',
  rasterized && '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  !opt['no-manifest'] && '<link rel="manifest" href="/manifest.webmanifest">',
  `<meta name="theme-color" content="${theme}">`,
].filter(Boolean);
console.log(`\n<head>:\n  ${headLines.join('\n  ')}`);
