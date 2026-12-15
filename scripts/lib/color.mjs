// Colour parsing helpers. No dependencies.
// slop-scan-ignore-file
// Every parser returns { r, g, b } in 0..1, or null if it cannot parse.

const NAMED = {
  purple: '#800080', violet: '#ee82ee', indigo: '#4b0082', blueviolet: '#8a2be2',
  magenta: '#ff00ff', fuchsia: '#ff00ff', hotpink: '#ff69b4', deeppink: '#ff1493',
  mediumpurple: '#9370db', darkviolet: '#9400d3', orchid: '#da70d6', plum: '#dda0dd',
  blue: '#0000ff', royalblue: '#4169e1', dodgerblue: '#1e90ff', cyan: '#00ffff',
  aqua: '#00ffff', pink: '#ffc0cb', black: '#000000', white: '#ffffff',
};

export function parseHex(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3 || h.length === 4) h = [...h.slice(0, 3)].map((c) => c + c).join('');
  else if (h.length === 8) h = h.slice(0, 6);
  if (h.length !== 6 || /[^0-9a-f]/i.test(h)) return null;
  const n = parseInt(h, 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

function num(v, scale = 1) {
  v = v.trim();
  if (v.endsWith('%')) return (parseFloat(v) / 100) * scale;
  return parseFloat(v);
}

function oklchToRgb(L, C, H) {
  const hr = (H * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const [r, g, bl] = lin.map((c) => {
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055;
    return Math.min(1, Math.max(0, v));
  });
  return { r, g, b: bl };
}

function hslToRgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: f(0), g: f(8), b: f(4) };
}

/** Parse one CSS colour token (hex, rgb(), hsl(), oklch(), or a few named colours). */
export function parseColor(token) {
  const t = token.trim().toLowerCase();
  if (t.startsWith('#')) return parseHex(t);
  if (NAMED[t]) return parseHex(NAMED[t]);
  const m = t.match(/^(rgba?|hsla?|oklch)\(([^)]*)\)$/);
  if (!m) return null;
  const parts = m[2].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
  if (parts.length < 3) return null;
  if (m[1].startsWith('rgb')) {
    return { r: num(parts[0], 255) / 255, g: num(parts[1], 255) / 255, b: num(parts[2], 255) / 255 };
  }
  if (m[1].startsWith('hsl')) {
    return hslToRgb(parseFloat(parts[0]), num(parts[1]) / (parts[1].endsWith('%') ? 1 : 100), num(parts[2]) / (parts[2].endsWith('%') ? 1 : 100));
  }
  // oklch(L C H)
  const L = parts[0].endsWith('%') ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
  return oklchToRgb(L, parseFloat(parts[1]), parseFloat(parts[2]) || 0);
}

export function toHsl({ r, g, b }) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return { h, s, l };
}

export function luminance({ r, g, b }) {
  const f = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Find colour tokens inside a string (e.g. a gradient's arguments). */
export function findColors(str) {
  const re = /#[0-9a-f]{3,8}\b|(?:rgba?|hsla?|oklch)\([^)]*\)|\b(?:purple|violet|indigo|blueviolet|magenta|fuchsia|hotpink|deeppink|mediumpurple|darkviolet|orchid|royalblue|dodgerblue|blue|cyan|aqua|pink)\b/gi;
  return (str.match(re) || []).map(parseColor).filter(Boolean);
}
