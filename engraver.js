// Engraving engine for 254 Texas Insider.
// Turns any tonal image (a licensed file photo of a place, an authorized portrait photo, or a shaded scene)
// into hand-engraved-looking ink work: line weight follows the image's light and shadow, the way a
// copperplate engraver swells a burin line in shadow and thins it in light.
// Five base styles (copperplate, woodcut, architectural, stipple, technical) plus nine subject styles:
// business, government, manufacturing, infrastructure, sports, community, real-estate, history, leadership.
const sharp = require("sharp");
// Bump when the house engraving changes; every cached engraving is then redrawn on the next build.
const ENGINE_VERSION = "2026.11.29-3";
const INK = "#16243d", ACC = "#b54c17", PAPER = "#ffffff";

async function tones(buf, W, H, opt) {
  let img = sharp(buf).rotate().resize(W, H, { fit: "cover", position: opt.pos || "attention" }).grayscale();
  if (opt.normalize !== false) img = img.normalize();
  if (opt.blur) img = img.blur(opt.blur);
  const { data } = await img.raw().toBuffer({ resolveWithObject: true });
  const g = opt.gamma || 1;
  const T = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) { const l = data[i] / 255; T[i] = Math.pow(1 - l, g); }
  return T;
}
function edges(T, W, H) {
  const E = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    const gx = -T[i - W - 1] - 2 * T[i - 1] - T[i + W - 1] + T[i - W + 1] + 2 * T[i + 1] + T[i + W + 1];
    const gy = -T[i - W - 1] - 2 * T[i - W] - T[i - W + 1] + T[i + W - 1] + 2 * T[i + W] + T[i + W + 1];
    E[i] = Math.sqrt(gx * gx + gy * gy);
  }
  return E;
}
const at = (T, W, H, x, y) => { const xi = Math.max(0, Math.min(W - 1, Math.round(x))), yi = Math.max(0, Math.min(H - 1, Math.round(y))); return T[yi * W + xi]; };
const f1 = n => Math.round(n * 10) / 10, f2 = n => Math.round(n * 100) / 100;

// One family of parallel, tone-modulated engraved lines. Lines can wave slightly (copperplate) or stay straight.
function hatch(T, W, H, { angle, spacing, maxW, minT = 0, gain = 1, wave = 0, waveLen = 220, step = 2, mask }) {
  const a = angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), R = Math.hypot(W, H) / 2 + spacing, cx = W / 2, cy = H / 2;
  let d = "";
  for (let k = -R; k <= R; k += spacing) {
    let up = [], dn = [];
    const flush = () => { if (up.length > 1) d += "M" + up.map(p => f1(p[0]) + " " + f1(p[1])).join("L") + "L" + dn.reverse().map(p => f1(p[0]) + " " + f1(p[1])).join("L") + "Z"; up = []; dn = []; };
    for (let s = -R; s <= R; s += step) {
      const off = wave ? Math.sin((s + k * 1.7) / waveLen * Math.PI * 2) * wave : 0;
      const x = cx + s * ca - (k + off) * sa, y = cy + s * sa + (k + off) * ca;
      if (x < -4 || y < -4 || x > W + 4 || y > H + 4) { flush(); continue; }
      let t = at(T, W, H, x, y); if (mask) t *= at(mask, W, H, x, y);
      const w = Math.max(0, (t - minT) / (1 - minT)) * gain * maxW;
      if (w < 0.12) { flush(); continue; }
      up.push([x - sa * w, y + ca * w]); dn.push([x + sa * w, y - ca * w]);
    }
    flush();
  }
  return d;
}
// Stipple: dots on a jittered grid, dot size follows tone (hedcut / stipple portrait look).
function stipple(T, W, H, { cell = 5, maxR = 2.4, minT = 0.04, jitter = 0.45, seed = 7, mask }) {
  let h = seed >>> 0; const rnd = () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // mulberry32
  let d = "";
  for (let y = 0; y < H; y += cell * 0.866) { const row = Math.round(y / (cell * 0.866)); for (let x = (row % 2) * cell / 2; x < W; x += cell) {
    const px = x + (rnd() - 0.5) * cell * jitter, py = y + (rnd() - 0.5) * cell * jitter;
    let t = at(T, W, H, px, py); if (mask) t *= at(mask, W, H, px, py);
    if (t < minT) continue; const r = maxR * Math.sqrt(t);
    if (r < 0.35) continue; d += `M${f2(px - r)} ${f2(py)}a${f2(r)} ${f2(r)} 0 1 0 ${f2(2 * r)} 0a${f2(r)} ${f2(r)} 0 1 0 ${f2(-2 * r)} 0Z`;
  } }
  return d;
}
function contour(T, W, H, thr, size) { const E = edges(T, W, H); let d = ""; for (let y = 1; y < H - 1; y += 1) for (let x = 1; x < W - 1; x += 1) { const e = E[y * W + x]; if (e > thr) { const r = Math.min(size, 0.35 + (e - thr) * 0.9); d += `M${x - r} ${y}h${2 * r}v${0.9}h${-2 * r}Z`; } } return d; }
// Vignette mask: fades the engraving out toward the edges (oval or soft rectangle) so it sits on clean white.
function vignette(W, H, kind) { const M = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const nx = (x - W / 2) / (W / 2), ny = (y - H / 2) / (H / 2); let v; if (kind === "oval") { const r = Math.hypot(nx * 1.02, ny * 1.08); v = 1 - Math.max(0, Math.min(1, (r - 0.78) / 0.2)); } else if (kind === "soft") { const r = Math.max(Math.abs(nx), Math.abs(ny)); v = 1 - Math.max(0, Math.min(1, (r - 0.86) / 0.13)); } else v = 1; M[y * W + x] = v; } return M; }

const STYLES = {
  // Fine, gently waving parallel lines plus a second crossing set in shadow; the classic banknote / magazine engraving.
  copperplate: T => [{ angle: -18, spacing: 4.2, maxW: 1.9, gain: 1.05, wave: 2.2, waveLen: 260 }, { angle: 38, spacing: 4.6, maxW: 1.4, minT: 0.48, gain: 1.2, wave: 1.4 }, { angle: 88, spacing: 5.2, maxW: 1.1, minT: 0.72, gain: 1.4 }],
  // Bold, chunky cuts with strong blacks, like a carved block print.
  woodcut: T => [{ angle: -6, spacing: 7.5, maxW: 3.7, gain: 1.25, wave: 3.5, waveLen: 140, step: 3 }, { angle: 70, spacing: 9, maxW: 3.2, minT: 0.62, gain: 1.6, step: 3 }],
  // Horizontal hatching with crisp outlines: buildings, streetscapes, construction.
  architectural: T => [{ angle: 0, spacing: 3.8, maxW: 1.6, gain: 1.05 }, { angle: 90, spacing: 4.4, maxW: 1.15, minT: 0.55, gain: 1.3 }, { angle: 45, spacing: 6, maxW: 0.9, minT: 0.78, gain: 1.4 }],
  // Technical: even crosshatch at 45/-45 with strong contour lines, like a patent or engineering plate.
  technical: T => [{ angle: 45, spacing: 5, maxW: 1.25, minT: 0.12, gain: 1.1 }, { angle: -45, spacing: 5, maxW: 1.25, minT: 0.45, gain: 1.2 }, { angle: 0, spacing: 7, maxW: 0.8, minT: 0.75, gain: 1.3 }],
  // Subject styles (house standard). Each is a variation of the same navy engraving family.
  // Business: polished banknote copperplate, fine waving lines with a crossing set in shadow.
  business: T => [{ angle: -22, spacing: 3.8, maxW: 1.7, gain: 1.05, wave: 1.8, waveLen: 300 }, { angle: 34, spacing: 4.2, maxW: 1.3, minT: 0.45, gain: 1.2, wave: 1.1 }, { angle: 84, spacing: 5, maxW: 1, minT: 0.7, gain: 1.4 }],
  // Government: civic architecture; level horizontal hatching, plumb verticals in shadow.
  government: T => [{ angle: 0, spacing: 3.6, maxW: 1.55, gain: 1.05 }, { angle: 90, spacing: 4.2, maxW: 1.15, minT: 0.5, gain: 1.3 }, { angle: 30, spacing: 5.6, maxW: 0.85, minT: 0.76, gain: 1.4 }],
  // Manufacturing: heavier steel-plate cuts, strong diagonal with dense crosshatch in shadow.
  manufacturing: T => [{ angle: 30, spacing: 4.4, maxW: 2.1, gain: 1.1 }, { angle: -40, spacing: 4.6, maxW: 1.6, minT: 0.4, gain: 1.25 }, { angle: 90, spacing: 5.5, maxW: 1.1, minT: 0.68, gain: 1.4 }],
  // Infrastructure: engineering-plate crosshatch at 45/-45 with a level third set.
  infrastructure: T => [{ angle: 45, spacing: 4.6, maxW: 1.3, minT: 0.08, gain: 1.1 }, { angle: -45, spacing: 4.6, maxW: 1.3, minT: 0.42, gain: 1.2 }, { angle: 0, spacing: 6.5, maxW: 0.85, minT: 0.72, gain: 1.3 }],
  // Sports: energetic, steep waving strokes.
  sports: T => [{ angle: -32, spacing: 4, maxW: 1.9, gain: 1.1, wave: 3, waveLen: 180 }, { angle: 28, spacing: 4.6, maxW: 1.4, minT: 0.5, gain: 1.25, wave: 2 }],
  // Community: warm, softer copperplate with gentle wave.
  community: T => [{ angle: -12, spacing: 4.2, maxW: 1.75, gain: 1, wave: 2.6, waveLen: 240 }, { angle: 50, spacing: 5, maxW: 1.2, minT: 0.55, gain: 1.2, wave: 1.6 }],
  // Real estate: architectural with a light diagonal sky.
  "real-estate": T => [{ angle: 0, spacing: 3.8, maxW: 1.5, gain: 1.05 }, { angle: 60, spacing: 4.6, maxW: 1.1, minT: 0.5, gain: 1.25 }, { angle: 90, spacing: 5.8, maxW: 0.9, minT: 0.74, gain: 1.4 }],
  // History: 19th-century wood engraving, bolder curved strokes.
  history: T => [{ angle: -8, spacing: 5.5, maxW: 2.6, gain: 1.15, wave: 3, waveLen: 160, step: 2.5 }, { angle: 66, spacing: 6.5, maxW: 2, minT: 0.58, gain: 1.4, step: 2.5 }],
  // Leadership (non-portrait scenes about leaders): refined copperplate, close spacing.
  leadership: T => [{ angle: -25, spacing: 3.4, maxW: 1.45, gain: 1.05, wave: 1.4, waveLen: 320 }, { angle: 30, spacing: 3.8, maxW: 1.1, minT: 0.46, gain: 1.2, wave: 1 }, { angle: 85, spacing: 4.6, maxW: 0.9, minT: 0.72, gain: 1.4 }],
  stipple: () => [],
  portrait: () => []
};

// Selective accent: where the source has strong warm color (orange, red, rust), cut those lines in burnt orange.
async function accentMask(buf, W, H, pos) {
  const { data } = await sharp(buf).rotate().resize(W, H, { fit: "cover", position: pos || "attention" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const A = new Float32Array(W * H); let n = 0;
  for (let i = 0; i < W * H; i++) { const r = data[3 * i], g = data[3 * i + 1], b = data[3 * i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
    let h = 0; if (mx !== mn) { if (mx === r) h = ((g - b) / (mx - mn)) % 6; else if (mx === g) h = (b - r) / (mx - mn) + 2; else h = (r - g) / (mx - mn) + 4; h *= 60; if (h < 0) h += 360; }
    if ((h < 38 || h > 345) && sat > 0.5 && mx > 110) { A[i] = 1; n++; } }
  if (n > W * H * 0.07 || n < W * H * 0.002) return null; // keep accents selective
  return A;
}
// buf: source image. Returns an SVG string of the engraving (W x H) on clean white.
async function engrave(buf, { W = 1200, H = 675, style = "copperplate", pos, frame = "soft", gamma = 1.15, contourThr, accent, seed = 7, erase, colorAccent = true, scale = 1, normalize = true } = {}) {
  const T = await tones(buf, W, H, { pos, gamma, blur: style === "woodcut" || style === "history" ? 1.6 : 0.6, normalize });
  const mask = vignette(W, H, frame);
  if (erase) for (const [ex, ey, ew, eh] of erase) for (let y = Math.max(0, Math.round(ey * H)); y < Math.min(H, Math.round((ey + eh) * H)); y++) for (let x = Math.max(0, Math.round(ex * W)); x < Math.min(W, Math.round((ex + ew) * W)); x++) mask[y * W + x] = 0;
  const AM = colorAccent ? await accentMask(buf, W, H, pos) : null;
  const navyMask = AM ? mask.map((v, i) => v * (1 - AM[i])) : mask, orangeMask = AM ? mask.map((v, i) => v * AM[i]) : null;
  let paths = "";
  const sc = L => Object.assign({}, L, { spacing: L.spacing * scale, maxW: L.maxW * scale });
  if (style === "stipple" || style === "portrait") {
    paths += `<path d="${stipple(T, W, H, { cell: 4.4 * scale, maxR: 2.25 * scale, mask: navyMask, seed, minT: style === "portrait" ? 0.06 : 0.04 })}" fill="${INK}"/>`;
    paths += `<path d="${hatch(T, W, H, { angle: -35, spacing: 3.6 * scale, maxW: 0.85 * scale, minT: style === "portrait" ? 0.42 : 0.62, gain: 1.4, mask: navyMask })}" fill="${INK}"/>`;
  } else {
    for (const L of STYLES[style](T)) { paths += `<path d="${hatch(T, W, H, Object.assign({ mask: navyMask }, sc(L)))}" fill="${INK}"/>`; if (orangeMask) paths += `<path d="${hatch(T, W, H, Object.assign({}, sc(L), { mask: orangeMask, minT: 0, gain: (L.gain || 1) * 1.25 }))}" fill="${ACC}"/>`; }
  }
  const cthr = contourThr != null ? contourThr : ({ copperplate: 0.85, woodcut: 1.2, architectural: 0.6, technical: 0.5, stipple: 0.9, portrait: 0.75, business: 0.8, government: 0.6, manufacturing: 0.7, infrastructure: 0.55, sports: 0.9, community: 0.9, "real-estate": 0.65, history: 1.1, leadership: 0.8 }[style] || 0.85);
  const Tc = await tones(buf, W, H, { pos, gamma: 1, blur: 1.2 });
  for (let i = 0; i < Tc.length; i++) Tc[i] *= mask[i];
  paths += `<path d="${contour(Tc, W, H, cthr, (style === "woodcut" || style === "history" ? 1.4 : 0.9) * scale)}" fill="${INK}" opacity="0.85"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="${PAPER}"/>${paths}${accent || ""}</svg>`;
}
// The 254 Portrait: head-and-shoulders engraving. Stipple models the face, crosshatch models clothing and hair shadow.
// mask: Float32Array (1 = draw, 0 = paper) isolating the person from the background.
async function engravePortrait(buf, { W = 800, H = 1000, mask, seed = 11, gamma = 1.1, neck = 0.6 } = {}) {
  // local contrast (like an engraver reading form) then a light tone curve so skin stays open and airy
  buf = await sharp(buf).resize(W, H, { fit: "cover", position: "north" }).grayscale().clahe({ width: Math.round(W / 8), height: Math.round(H / 8), maxSlope: 3 }).toBuffer();
  const T = await tones(buf, W, H, { pos: "north", gamma, blur: 0.5 });
  const M = mask || new Float32Array(W * H).fill(1);
  const body = new Float32Array(W * H), head = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { const b = Math.max(0, Math.min(1, (y / H - neck) / 0.1)); for (let x = 0; x < W; x++) { const i = y * W + x; body[i] = M[i] * b; head[i] = M[i] * (1 - b * 0.75); } }
  let paths = "";
  paths += `<path d="${stipple(T, W, H, { cell: 3.0, maxR: 1.32, minT: 0.06, jitter: 0.6, seed, mask: head })}" fill="${INK}"/>`;
  paths += `<path d="${hatch(T, W, H, { angle: -38, spacing: 3.2, maxW: 1.1, minT: 0.5, gain: 1.4, mask: head, wave: 0.8, waveLen: 140 })}" fill="${INK}"/>`;
  paths += `<path d="${hatch(T, W, H, { angle: -40, spacing: 3.6, maxW: 1.4, minT: 0.12, gain: 1.1, mask: body, wave: 1.2, waveLen: 200 })}" fill="${INK}"/>`;
  paths += `<path d="${hatch(T, W, H, { angle: 42, spacing: 3.6, maxW: 1.15, minT: 0.4, gain: 1.25, mask: body })}" fill="${INK}"/>`;
  paths += `<path d="${hatch(T, W, H, { angle: 90, spacing: 4.4, maxW: 0.8, minT: 0.72, gain: 1.4, mask: body })}" fill="${INK}"/>`;
  // Ink line work (XDoG, the "difference of Gaussians" line drawing): crisp eyes, mouth, hair and collar lines.
  const b1 = await sharp(buf).extractChannel(0).blur(1.1).raw().toBuffer(), b2 = await sharp(buf).extractChannel(0).blur(1.9).raw().toBuffer();
  const ink = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { const D = (b1[i] - 0.985 * b2[i]) / 255, e = D >= -0.004 ? 1 : 1 + Math.tanh(90 * (D + 0.004)); const a = Math.max(0, Math.min(1, (1 - e) * 1.25)) * M[i];
    ink[4 * i] = 0x16; ink[4 * i + 1] = 0x24; ink[4 * i + 2] = 0x3d; ink[4 * i + 3] = Math.round(a * 235); }
  const lines = await sharp(ink, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="${PAPER}"/>${paths}</svg>`, lines };
}
module.exports = { engrave, engravePortrait, ENGINE_VERSION, INK, ACC, PAPER };
