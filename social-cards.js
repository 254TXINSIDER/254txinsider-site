// 254 Texas Insider social cards in the house style (ART-STANDARDS.md): the story's engraving on white paper,
// serif headline, editorial rules, restrained burnt orange. Recognizable as 254 Texas Insider at a glance.
//
// Usage (run `node art.js` first so .art-cache has the engravings):
//   node social-cards.js --id <story-id> --format fb|ig|story --hook "Big short hook" [--kicker "GROWTH · TEMPLE"]
//        [--sub "One supporting line"] [--cta "FULL STORY: LINK IN BIO"] [--tap "this picture"] [--swipe] [--art path.webp] --out file.jpg
// Formats: fb = Facebook feed 1080x1350, ig = Instagram carousel cover 1080x1350, story = Instagram Story 1080x1920.
// Output is JPG (Buffer, Facebook and Instagram all accept it). Every card carries a small art label for honesty.
const fs = require("fs"), path = require("path"), sharp = require("sharp"), opentype = require("opentype.js");
const ROOT = __dirname, CACHE = path.join(ROOT, ".art-cache");
const INK = "#16243d", ACC = "#b54c17", MUTED = "#5b6676", RULE = "#16243d";
const fdir = p => path.join(ROOT, "node_modules/@expo-google-fonts", p);
const F = {
  serifB: opentype.loadSync(fdir("libre-caslon-text/700Bold/LibreCaslonText_700Bold.ttf")),
  serif: opentype.loadSync(fdir("libre-caslon-text/400Regular/LibreCaslonText_400Regular.ttf")),
  serifI: opentype.loadSync(fdir("libre-caslon-text/400Regular_Italic/LibreCaslonText_400Regular_Italic.ttf")),
  cap: opentype.loadSync(fdir("oswald/500Medium/Oswald_500Medium.ttf")),
  capB: opentype.loadSync(fdir("oswald/700Bold/Oswald_700Bold.ttf"))
};
const width = (f, t, size, ls = 0) => f.getAdvanceWidth(t, size) + ls * Math.max(0, t.length - 1);
// Draw text as paths (no font install needed). Letter-spacing is applied glyph by glyph.
function text(f, t, x, y, size, fill, anchor = "start", ls = 0) {
  const w = width(f, t, size, ls); let cx = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x, d = "";
  if (!ls) return `<path d="${f.getPath(t, cx, y, size).toPathData(1)}" fill="${fill}"/>`;
  for (const ch of t) { d += f.getPath(ch, cx, y, size).toPathData(1); cx += f.getAdvanceWidth(ch, size) + ls; }
  return `<path d="${d}" fill="${fill}"/>`;
}
// Wrap and shrink a headline to fit maxW in at most maxLines lines.
function fitLines(f, t, size, maxW, maxLines, minSize) {
  for (let s = size; s >= minSize; s -= 2) {
    const words = t.split(/\s+/), lines = []; let cur = "";
    for (const w of words) { const n = cur ? cur + " " + w : w; if (width(f, n, s) > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
    if (cur) lines.push(cur);
    if (lines.length <= maxLines && lines.every(l => width(f, l, s) <= maxW)) return { lines, size: s };
  }
  return { lines: [t], size: minSize };
}
const rule = (x1, y, x2, w = 2, c = RULE) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="${w}" fill="${c}"/>`;
const dbl = (x1, y, x2) => rule(x1, y, x2, 4) + rule(x1, y + 9, x2, 1.5);

function masthead(W, y) {
  // Small newspaper nameplate: rules, ESTABLISHED 2026, the name, the tagline.
  let s = dbl(60, y, W - 60);
  s += text(F.cap, "ESTABLISHED 2026", W / 2, y + 52, 22, MUTED, "middle", 6);
  s += text(F.serifB, "254 TEXAS INSIDER", W / 2, y + 118, 62, INK, "middle", 1);
  s += text(F.serifI, "The Pulse of the 254", W / 2, y + 160, 30, ACC, "middle");
  s += rule(60, y + 184, W - 60, 1.5);
  return s;
}
const ART_LABEL = { "ai-engraving": "AI-generated illustration, engraved by 254 Texas Insider", "photo-engraving": "Engraved from a licensed file photo", engraving: "Editorial illustration", photo: "File photo" };

async function card({ id, format = "fb", hook, kicker, sub, cta, tap = "this picture", swipe, art, label: labelOverride, out }) {
  const W = 1080, H = format === "story" ? 1920 : 1350;
  const man = fs.existsSync(path.join(CACHE, "manifest.json")) ? JSON.parse(fs.readFileSync(path.join(CACHE, "manifest.json"), "utf8")) : {};
  const artFile = art || path.join(CACHE, id + ".webp");
  if (!fs.existsSync(artFile)) throw new Error("No engraving for " + id + " (run node art.js, or pass --art)");
  const info = man[id] || {};
  let label = info.lib ? "Representative AI illustration, engraved by 254 Texas Insider; not this event" : ART_LABEL[info.kind] || "Illustration by 254 Texas Insider";
  if (info.kind === "photo-engraving" && info.by) label = `Engraved from a file photo by ${info.by}${info.lic ? ", " + info.lic : ""}`;
  if (info.kind === "jake-drawing" && info.label) label = info.label;
  if (labelOverride) label = labelOverride;
  const AW = 1080, AH = 608; // 16:9 engraving band, edge to edge on white paper
  let svg = "", artY;
  const kick = (kicker || "").toUpperCase();
  if (format === "story") {
    svg += masthead(W, 110);
    const h = fitLines(F.serifB, hook, 96, 960, 3, 58);
    let y = 370; if (kick) { svg += text(F.capB, kick, W / 2, y, 32, ACC, "middle", 5); y += 24; }
    h.lines.forEach((l, i) => svg += text(F.serifB, l, W / 2, y + h.size * (i + 1) * 1.08, h.size, INK, "middle"));
    artY = Math.max(720, Math.round(y + h.size * h.lines.length * 1.08 + 50));
    svg += text(F.serifI, label, W / 2, artY + AH + 34, 21, MUTED, "middle");
    // LINK IN BIO block, lower third (kept above Instagram's bottom controls)
    const by = artY + AH + 120;
    svg += text(F.capB, cta || "FULL STORY: LINK IN BIO", W / 2, by, 64, ACC, "middle", 2);
    const pw = 520; svg += `<rect x="${(W - pw) / 2}" y="${by + 34}" width="${pw}" height="84" rx="42" fill="none" stroke="${INK}" stroke-width="4"/>` + text(F.capB, "@254TEXASINSIDER", W / 2, by + 92, 40, INK, "middle", 3);
    svg += text(F.serif, `Tap the link in our bio, then tap ${tap}.`, W / 2, by + 172, 32, INK, "middle");
    svg += dbl(60, by + 212, W - 60);
  } else {
    svg += masthead(W, 56);
    artY = 268;
    svg += text(F.serifI, label, W - 60, artY + AH + 30, 19, MUTED, "end");
    let y = artY + AH + 92;
    if (kick) { svg += text(F.capB, kick, 60, y, 28, ACC, "start", 5); y += 16; }
    // headline must end above the footer rules: shrink until it fits the space left
    const room = H - 120 - y; let h = fitLines(F.serifB, hook, 84, 960, 3, 44);
    for (let sz = h.size; h.size * h.lines.length * 1.06 > room && sz > 44; sz -= 4) h = fitLines(F.serifB, hook, sz, 960, 3, 44);
    h.lines.forEach((l, i) => svg += text(F.serifB, l, 60, y + h.size * (i + 1) * 1.06, h.size, INK));
    y += h.size * h.lines.length * 1.06 + 20;
    if (sub && y < H - 160) { const s2 = fitLines(F.serif, sub, 34, 960, 2, 26); s2.lines.forEach((l, i) => svg += text(F.serif, l, 60, y + 40 + i * s2.size * 1.3, s2.size, MUTED)); }
    svg += dbl(60, H - 96, W - 60);
    if (format === "ig" && swipe) svg += `<rect x="${W - 60 - 200}" y="${H - 72}" width="200" height="56" rx="28" fill="${INK}"/>` + text(F.capB, "SWIPE", W - 178, H - 33, 28, "#fff", "middle", 3) + `<path d="M${W - 128} ${H - 44} h30 m-10 -10 l10 10 l-10 10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    else svg += text(F.capB, format === "ig" ? "LINK IN BIO" : "254TXINSIDER.COM", W - 60, H - 40, 28, ACC, "end", 3);
    svg += text(F.serifI, "The Pulse of the 254", 60, H - 40, 28, INK);
  }
  const base = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`;
  const artBuf = await sharp(artFile).resize(AW, AH, { fit: "cover" }).toBuffer();
  const img = await sharp(Buffer.from(base)).composite([{ input: artBuf, left: 0, top: artY }]).flatten({ background: "#fff" }).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, img);
  return out;
}
// Facebook card v3 (Jake, Dec. 13, 2026: "black and red, like the WILCO one, logo below, with the red more"), modeled on
// his brother's WILCO TX Insider cards: near-black 1080x1350 card, the picture full width at the top fading into black,
// a big bold centered uppercase headline (white, with the key words in red), a short red rule, Jake's round 254 logo
// centered below, and "READ MORE" with a down arrow. --red "<words>" picks the red words (default: the back half of the
// headline, from the last "for/in/on/at/to" or the middle). --foot is kept for the footer line under the logo.
// With no picture, the headline moves up and fills the card.
const INTER_B = opentype.loadSync(path.join(ROOT, "node_modules/@expo-google-fonts/inter/Inter_800ExtraBold.ttf"));
const INTER_M = opentype.loadSync(path.join(ROOT, "node_modules/@expo-google-fonts/inter/Inter_500Medium.ttf"));
const INTER_SB = opentype.loadSync(path.join(ROOT, "node_modules/@expo-google-fonts/inter/Inter_700Bold.ttf"));
async function bandCard({ id, hook, art, raw, label: labelOverride, red, foot = "READ MORE", out }) {
  const W = 1080, H = 1350, BLACK = "#0a0d14", RED = "#d8432a";
  const artFile = art || path.join(CACHE, id + ".webp"), hasArt = fs.existsSync(artFile);
  const man = fs.existsSync(path.join(CACHE, "manifest.json")) ? JSON.parse(fs.readFileSync(path.join(CACHE, "manifest.json"), "utf8")) : {};
  const info = man[id] || {};
  const label = labelOverride || (art ? (raw ? "Photo by 254 Texas Insider" : "Engraved from a 254 Texas Insider photo")
    : info.kind === "jake-drawing" && info.label ? info.label : info.lib ? "Representative AI illustration, engraved by 254 Texas Insider; not this event" : ART_LABEL[info.kind] || "Illustration by 254 Texas Insider");
  const PH = hasArt ? 640 : 0, M = 70, CW = W - 2 * M;
  // which words are red
  const words = hook.toUpperCase().replace(/\s+/g, " ").trim().split(" ");
  let redStart;
  if (red) { const rw = red.toUpperCase().trim().split(/\s+/); for (let i = 0; i + rw.length <= words.length; i++) if (rw.every((w, j) => words[i + j] === w)) { redStart = i; break; } }
  if (redStart === undefined) { let k = -1; words.forEach((w, i) => { if (i > 0 && i < words.length - 1 && /^(FOR|IN|ON|AT|TO|NEAR)$/.test(w)) k = i + 1; }); redStart = k > 0 ? k : Math.ceil(words.length / 2); }
  const redEnd = red ? redStart + red.trim().split(/\s+/).length : words.length;
  const logoS = 190, footH = 30 + 16 + logoS + 20 + 34; // rule, gap, logo, gap, READ MORE
  const top = hasArt ? PH - 40 : 120, bottom = H - 50 - footH;
  // wrap words into centered lines, shrinking until they fit
  let size, lines;
  for (size = hasArt ? 92 : 112; size >= 48; size -= 4) {
    lines = []; let cur = [];
    for (let i = 0; i < words.length; i++) { const t = [...cur, i].map(j => words[j]).join(" "); if (cur.length && width(INTER_B, t, size) > CW) { lines.push(cur); cur = [i]; } else cur.push(i); }
    if (cur.length) lines.push(cur);
    if (lines.every(l => width(INTER_B, l.map(j => words[j]).join(" "), size) <= CW) && lines.length * size * 1.08 <= bottom - top - 30) break;
  }
  if (size < 48) throw new Error("Headline too long for the card: shorten it");
  const lh = size * 1.08, blockH = lines.length * lh;
  let y = top + Math.max(0, (bottom - top - blockH) / 2) + size * 0.9;
  let svg = `<rect width="${W}" height="${H}" fill="${BLACK}"/>`, over = "";
  for (const l of lines) {
    const lw = width(INTER_B, l.map(j => words[j]).join(" "), size); let x = (W - lw) / 2;
    l.forEach((j, k) => { const t = words[j] + (k < l.length - 1 ? " " : ""); over += text(INTER_B, t, x, y, size, j >= redStart && j < redEnd ? RED : "#fff"); x += width(INTER_B, t, size); });
    y += lh;
  }
  let fy = H - 50 - footH;
  over += `<rect x="${(W - 300) / 2}" y="${fy + 10}" width="300" height="7" fill="${RED}"/>`;
  const logoY = fy + 46;
  const ft = String(foot).toUpperCase(), fw = width(INTER_SB, ft, 30, 5);
  over += text(INTER_SB, ft, W / 2 - 22, logoY + logoS + 52, 30, "#e6e8ee", "middle", 5);
  const ax = W / 2 - 22 + fw / 2 + 26, ay = logoY + logoS + 28;
  over += `<path d="M${ax} ${ay} v24 m-9 -9 l9 9 l9 -9" stroke="#e6e8ee" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const layers = [];
  if (hasArt) {
    layers.push({ input: await sharp(artFile).resize(W, PH, { fit: "cover" }).toBuffer(), left: 0, top: 0 });
    const lw = width(F.serifI, label, 20) + 24;
    layers.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${PH}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stop-color="${BLACK}" stop-opacity="0"/><stop offset="1" stop-color="${BLACK}" stop-opacity="1"/></linearGradient></defs><rect width="${W}" height="${PH}" fill="url(#g)"/><rect x="20" y="20" width="${lw}" height="34" rx="4" fill="#fff" fill-opacity="0.9"/>${text(F.serifI, label, 32, 43, 20, MUTED)}</svg>`), left: 0, top: 0 });
  }
  layers.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${over}</svg>`), left: 0, top: 0 });
  const logo = path.join(ROOT, "brand/logo-254-round.png");
  if (fs.existsSync(logo)) layers.push({ input: await sharp(logo).resize(logoS, logoS).png().toBuffer(), left: (W - logoS) / 2, top: Math.round(logoY) });
  const img = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${svg}</svg>`)).composite(layers).flatten({ background: BLACK }).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, img);
  return out;
}
module.exports = { card, bandCard };

if (require.main === module) {
  const a = process.argv.slice(2), o = {};
  for (let i = 0; i < a.length; i++) { if (a[i].startsWith("--")) { const k = a[i].slice(2); if (a[i + 1] && !a[i + 1].startsWith("--")) o[k] = a[++i]; else o[k] = true; } }
  if (!o.id || !o.hook || !o.out) { console.log("usage: node social-cards.js --id <story-id> --format fb|fbband|ig|story --hook \"...\" [--kicker] [--sub] [--cta] [--tap] [--swipe] [--art path] [--raw] [--label \"Illustration by 254 Texas Insider\"] --out file.jpg"); process.exit(1); }
  (o.format === "fbband" ? bandCard(o) : card(o)).then(f => console.log("wrote", f)).catch(e => { console.error("social-cards:", e.message); process.exit(1); });
}
