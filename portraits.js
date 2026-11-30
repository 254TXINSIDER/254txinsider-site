// The 254 Portrait: signature engraved portraits for 254 Texas Insider.
// Made ONLY from an authorized reference photo (provided by the person, their organization's press kit, or with
// written permission), so the likeness is the person's own. Without one, a symbolic emblem is drawn instead:
// never an invented face for a real person. Every portrait is labeled as an editorial illustration.
// Output: a head-and-shoulders portrait (4:5, clean white background) plus a small circular icon cut from it.
// Circles are reserved for the small icon.
const sharp = require("sharp");
const { engrave, engravePortrait, INK, ACC } = require("./engraver.js");
const KIND = { executive: {}, official: {}, entrepreneur: {}, community: {}, worker: {}, athlete: {}, guest: { ring: ACC } };
// Emblems for people without an authorized photo (symbolic, not a likeness).
const EMBLEM = {
  executive: `<rect x="300" y="330" width="200" height="150" rx="10" fill="#8a8a8a"/><rect x="360" y="300" width="80" height="40" rx="8" fill="none" stroke="#333" stroke-width="14"/><rect x="300" y="390" width="200" height="12" fill="#333"/>`,
  official: `<rect x="270" y="300" width="260" height="22" fill="#555"/><rect x="290" y="322" width="22" height="140" fill="#9a9a9a"/><rect x="350" y="322" width="22" height="140" fill="#9a9a9a"/><rect x="428" y="322" width="22" height="140" fill="#9a9a9a"/><rect x="488" y="322" width="22" height="140" fill="#9a9a9a"/><path d="M260 300 L400 230 L540 300 Z" fill="#6a6a6a"/><rect x="250" y="462" width="300" height="24" fill="#555"/>`,
  entrepreneur: `<path d="M280 470 L280 330 L520 330 L520 470 Z" fill="#a0a0a0"/><path d="M260 330 L300 280 L500 280 L540 330 Z" fill="#555"/><rect x="370" y="390" width="60" height="80" fill="#333"/>`,
  community: `<circle cx="340" cy="330" r="40" fill="#777"/><circle cx="460" cy="330" r="40" fill="#777"/><circle cx="400" cy="300" r="46" fill="#555"/><path d="M270 480 Q340 380 410 480 Z" fill="#999"/><path d="M390 480 Q460 380 530 480 Z" fill="#999"/><path d="M320 480 Q400 360 480 480 Z" fill="#666"/>`,
  worker: `<path d="M270 400 Q270 300 400 290 Q530 300 530 400 Z" fill="#888"/><rect x="250" y="395" width="300" height="26" rx="10" fill="#444"/><rect x="390" y="280" width="20" height="60" fill="#555"/>`,
  athlete: `<circle cx="400" cy="380" r="110" fill="#9a9a9a"/><path d="M330 300 Q400 380 330 460 M470 300 Q400 380 470 460" stroke="#333" stroke-width="10" fill="none"/>`,
  guest: `<rect x="355" y="250" width="90" height="160" rx="45" fill="#777"/><path d="M320 360 Q320 450 400 450 Q480 450 480 360" stroke="#444" stroke-width="14" fill="none"/><rect x="392" y="450" width="16" height="50" fill="#444"/><rect x="340" y="495" width="120" height="14" fill="#444"/>`
};

// Separates the person from a plain or soft background without a segmentation model:
// (1) pixels close to the photo's border color fade to paper, (2) a soft head-and-shoulders silhouette clears the corners.
// Best results come from a headshot on a plain backdrop; a photo already cut out on white is ideal.
async function personMask(img, W, H) {
  const { data } = await sharp(img).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = i => [data[3 * i], data[3 * i + 1], data[3 * i + 2]];
  const border = []; for (let x = 0; x < W; x += 4) { border.push(px(x), px(5 * W + x)); } for (let y = 0; y < H * 0.55; y += 4) { border.push(px(y * W), px(y * W + W - 1)); }
  const med = [0, 1, 2].map(c => border.map(p => p[c]).sort((a, b) => a - b)[border.length >> 1]);
  const raw = Buffer.alloc(W * H);
  for (let i = 0; i < W * H; i++) { const p = px(i), d = Math.hypot(p[0] - med[0], p[1] - med[1], p[2] - med[2]); raw[i] = Math.max(0, Math.min(255, (d - 18) * 5)); }
  const soft = await sharp(raw, { raw: { width: W, height: H, channels: 1 } }).blur(6).extractChannel(0).raw().toBuffer();
  const M = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nx = (x - W / 2) / W, ny = y / H;
    // head ellipse centered high, shoulders widening toward the bottom edge
    const headD = Math.hypot(nx / 0.3, (ny - 0.36) / 0.34), shoulder = ny > 0.55 ? Math.abs(nx) / (0.3 + (ny - 0.55) * 1.3) : 9;
    const sil = 1 - Math.max(0, Math.min(1, (Math.min(headD, shoulder) - 0.9) / 0.25));
    M[y * W + x] = sil * Math.max(soft[y * W + x] / 255, 0.15 * sil);
  }
  return M;
}

async function portrait(p, photoBuf, size = 800) {
  const k = KIND[p.kind] || KIND.community;
  let svg, symbolic = false, lines = null;
  const W = size, H = Math.round(size * 1.25);
  if (photoBuf) {
    const img = await sharp(photoBuf).rotate().resize(W, H, { fit: "cover", position: "north" }).flatten({ background: "#fff" }).png().toBuffer();
    ({ svg, lines } = await engravePortrait(img, { W, H, mask: await personMask(img, W, H), seed: p.id ? p.id.length * 7 : 11 }));
  } else {
    symbolic = true;
    const src = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"><rect width="800" height="1000" fill="#fff"/><g transform="translate(400 500) scale(1.7) translate(-400 -385)">${EMBLEM[p.kind] || EMBLEM.community}</g></svg>`)).resize(W, H).png().toBuffer();
    svg = await engrave(src, { W, H, style: "government", frame: "soft", gamma: 1, normalize: false, colorAccent: false, scale: size / 800 });
  }
  let full = await sharp(Buffer.from(svg)).png().toBuffer();
  if (lines) full = await sharp(full).composite([{ input: lines }]).png().toBuffer();
  const webp = await sharp(full).webp({ quality: 86 }).toBuffer();
  // Small circular profile icon (240px), cropped on the face.
  const ic = 240, face = await sharp(full).extract({ left: Math.round(W * (symbolic ? 0.14 : 0.08)), top: Math.round(H * (symbolic ? 0.24 : 0.12)), width: Math.round(W * (symbolic ? 0.72 : 0.84)), height: Math.round(W * (symbolic ? 0.72 : 0.84)) }).resize(ic, ic).toBuffer();
  const ring = k.ring || INK;
  const icon = await sharp(face).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ic}" height="${ic}"><defs><mask id="m"><rect width="${ic}" height="${ic}" fill="#fff"/><circle cx="${ic / 2}" cy="${ic / 2}" r="${ic / 2 - 3}" fill="#000"/></mask></defs><rect width="${ic}" height="${ic}" fill="#fff" mask="url(#m)"/><circle cx="${ic / 2}" cy="${ic / 2}" r="${ic / 2 - 4}" fill="none" stroke="${ring}" stroke-width="3"/></svg>`) }]).webp({ quality: 84 }).toBuffer();
  return { webp, icon, symbolic };
}
module.exports = { portrait, KIND };
