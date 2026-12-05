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
// Facebook "band" card (Jake, Dec. 5, 2026): picture on top, solid navy band below with a burnt-orange
// category pill and a big white headline, footer "Full story: link in the first comment" + nameplate.
// Picture = --art (Jake's own photo, engraved or as-is) or the story's engraving; with neither, the band fills the card.
async function bandCard({ id, hook, kicker, art, raw, label: labelOverride, foot = "Full story: link in the first comment", out }) {
  const W = 1080, H = 1350, NAVY = "#16243d", ORANGE = "#b54c17";
  const artFile = art || path.join(CACHE, id + ".webp"), hasArt = fs.existsSync(artFile);
  const man = fs.existsSync(path.join(CACHE, "manifest.json")) ? JSON.parse(fs.readFileSync(path.join(CACHE, "manifest.json"), "utf8")) : {};
  const info = man[id] || {};
  const label = labelOverride || (art ? (raw ? "Photo by 254 Texas Insider" : "Engraved from a 254 Texas Insider photo")
    : info.lib ? "Representative AI illustration, engraved by 254 Texas Insider; not this event" : ART_LABEL[info.kind] || "Illustration by 254 Texas Insider");
  const PH = hasArt ? 640 : 0, bandY = PH;
  let svg = `<rect x="0" y="${bandY}" width="${W}" height="${H - bandY}" fill="${NAVY}"/>`;
  if (hasArt) svg += `<rect x="0" y="${bandY}" width="${W}" height="8" fill="${ORANGE}"/>`;
  let y = bandY + (hasArt ? 70 : 150);
  if (!hasArt) { svg += text(F.serifB, "254 TEXAS INSIDER", W / 2, 110, 54, "#fff", "middle", 1) + rule(60, 140, W - 60, 1.5, "#fff"); }
  const kick = (kicker || "BUSINESS").toUpperCase();
  const kw = width(F.capB, kick, 30, 4) + 44;
  svg += `<rect x="60" y="${y}" width="${kw}" height="50" rx="6" fill="${ORANGE}"/>` + text(F.capB, kick, 82, y + 37, 30, "#fff", "start", 4);
  y += 50 + 24;
  const footY = H - 110, room = footY - 40 - y;
  let h = fitLines(F.serifB, hook, hasArt ? 84 : 104, 960, hasArt ? 4 : 6, 48);
  for (let sz = h.size; h.size * h.lines.length * 1.12 > room && sz > 48; sz -= 4) h = fitLines(F.serifB, hook, sz, 960, 6, 48);
  if (h.size * h.lines.length * 1.12 > room || h.lines.some(l => width(F.serifB, l, h.size) > 960)) throw new Error("Headline too long for the band card: shorten it");
  h.lines.forEach((l, i) => svg += text(F.serifB, l, 60, y + h.size * (i + 1) * 1.12, h.size, "#fff"));
  svg += rule(60, footY, W - 60, 1.5, "#8a96ab");
  svg += text(F.serif, foot, 60, footY + 58, 30, "#c9d1de");
  svg += text(F.capB, "254 TEXAS INSIDER", W - 60, footY + 58, 34, "#fff", "end", 2);
  const base = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`;
  const layers = [];
  if (hasArt) {
    const artBuf = await sharp(artFile).resize(W, PH, { fit: "cover" }).toBuffer();
    layers.push({ input: artBuf, left: 0, top: 0 });
    // art label on the picture (never removed)
    const lab = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${PH}"><rect x="${W - 60 - width(F.serifI, label, 19) - 24}" y="${PH - 44}" width="${width(F.serifI, label, 19) + 24}" height="32" rx="4" fill="#fff" fill-opacity="0.85"/>${text(F.serifI, label, W - 72, PH - 22, 19, MUTED, "end")}</svg>`;
    layers.push({ input: Buffer.from(lab), left: 0, top: 0 });
  }
  const img = await sharp(Buffer.from(base)).composite(layers).flatten({ background: "#fff" }).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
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
