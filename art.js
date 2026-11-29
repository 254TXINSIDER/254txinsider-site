// Builds story art before build.js runs (Netlify: "node art.js; node build.js"). House standard: ART-STANDARDS.md.
// Sources, in order: commissioned AI art (assets/art/<id>.webp), a series image (assets/art/series/), a licensed
// file photo (assets/art-sources.js), a closely matching library illustration, or no image. All are engraved.
// Output: .art-cache/<id>.webp + <id>-sm.webp + manifest.json. Incremental and cached between builds. Never fails the build.
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = __dirname, OUT = path.join(ROOT, ".art-cache");
const load = (f, key) => { const sb = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), "utf8"), sb); return sb.window[key]; };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const manifest = {};
  // Incremental: an engraving is redrawn only when its source, style or the engine version changes.
  const PREV = (() => { try { return JSON.parse(fs.readFileSync(path.join(OUT, "manifest.json"), "utf8")); } catch (e) { return {}; } })();
  const crypto = require("crypto"), hash = (...parts) => crypto.createHash("sha1").update(parts.join("|")).digest("hex").slice(0, 16);
  const fileHash = f => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex").slice(0, 16);
  let reused = 0;
  const reuse = (id, key) => { const p = PREV[id]; if (p && p.key === key && fs.existsSync(path.join(OUT, id + ".webp")) && fs.existsSync(path.join(OUT, id + "-sm.webp"))) { manifest[id] = p; reused++; return true; } return false; };
  let sharp, opentype, FB, FR, SERIF;
  const { plate } = require("./engrave.js");
  try {
    sharp = require("sharp"); opentype = require("opentype.js");
    const fdir = path.join(ROOT, "node_modules/@expo-google-fonts/oswald");
    FB = opentype.loadSync(path.join(fdir, "700Bold/Oswald_700Bold.ttf"));
    FR = opentype.loadSync(path.join(fdir, "500Medium/Oswald_500Medium.ttf"));
    const cdir = path.join(ROOT, "node_modules/@expo-google-fonts/libre-caslon-text");
    SERIF = { serif: opentype.loadSync(path.join(cdir, "400Regular/LibreCaslonText_400Regular.ttf")), serifB: opentype.loadSync(path.join(cdir, "700Bold/LibreCaslonText_700Bold.ttf")) };
  } catch (e) { console.log("art: image tools unavailable, skipping:", e.message); fs.writeFileSync(path.join(OUT, "manifest.json"), "{}"); return; }

  const STORIES = load("assets/stories.js", "STORIES");
  const ART = fs.existsSync(path.join(ROOT, "assets/art-sources.js")) ? load("assets/art-sources.js", "ART") : {};
  const SEC = { business: "Business", markets: "Markets", growth: "Growth", "real-estate": "Real Estate", education: "Education", government: "Government", "we-the-people": "We the People", sports: "Sports", "things-to-do": "Things to Do" };
  const logo = fs.readFileSync(path.join(ROOT, "assets/logo.webp"));
  const W = 1200, H = 675;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  const textPath = (font, str, x, y, size, fill) => `<path d="${font.getPath(str, x, y, size).toPathData(1)}" fill="${fill}"/>`;
  const width = (font, str, size) => font.getAdvanceWidth(str, size);
  const wrap = (font, str, size, maxW) => {
    const words = str.split(/\s+/), lines = []; let cur = "";
    for (const w of words) { const t = cur ? cur + " " + w : w; if (width(font, t, size) > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur); return lines;
  };

  async function card(s, a) {
    const cat = (SEC[s.cat] || s.cat).toUpperCase(), city = (s.city || "Central Texas").toUpperCase();
    let body = "";
    // halftone dots
    let dots = "";
    for (let y = 0; y < H; y += 18) for (let x = 0; x < W; x += 18) { const r = Math.max(0, 5.5 - (x + y * 0.6) / 260); if (r > 0.4) dots += `<circle cx="${x + (y / 18 % 2 ? 9 : 0)}" cy="${y}" r="${r.toFixed(1)}"/>`; }
    // label pill
    const lw = width(FB, cat, 30) + 40;
    body += `<rect x="70" y="70" width="${lw}" height="52" rx="6" fill="#c75b26"/>` + textPath(FB, cat, 90, 108, 30, "#fff5e8");
    body += textPath(FR, city, 70 + lw + 22, 108, 28, "#f0a36f");
    if (a && a.big) {
      let size = 230; while (width(FB, a.big, size) > 1000 && size > 120) size -= 10;
      body += textPath(FB, a.big, 66, 400, size, "#fff5e8");
      const ll = wrap(FR, a.label || "", 46, 900).slice(0, 2);
      ll.forEach((l, i) => body += textPath(FR, l, 72, 470 + i * 56, 46, "#f0a36f"));
    } else {
      let size = 78, lines = wrap(FB, s.title, size, 1000);
      while (lines.length > 4 && size > 52) { size -= 4; lines = wrap(FB, s.title, size, 1000); }
      lines = lines.slice(0, 5);
      const top = 210 + Math.max(0, (4 - lines.length)) * size * 0.45;
      lines.forEach((l, i) => body += textPath(FB, l, 70, top + i * size * 1.12, size, "#fff5e8"));
    }
    body += `<rect x="70" y="${H - 92}" width="120" height="8" fill="#c75b26"/>` + textPath(FR, "254TXINSIDER.COM", 70, H - 50, 30, "#b9c0cf");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#13213c"/><g fill="#1f3460">${dots}</g><rect x="0" y="0" width="22" height="${H}" fill="#c75b26"/>${body}</svg>`;
    const lg = await sharp(logo).resize(150, 150).toBuffer();
    return sharp(Buffer.from(svg)).composite([{ input: lg, left: W - 200, top: H - 200 }]).webp({ quality: 82 }).toBuffer();
  }

  async function photo(a) {
    const r = await fetch(a.src, { headers: { "User-Agent": "254TexasInsiderBuild/1.0 (https://254txinsider.com; news site)" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    return sharp(buf).rotate().resize(W, H, { fit: "cover", position: a.pos || "attention" }).webp({ quality: 80 }).toBuffer();
  }

  const { engrave, ENGINE_VERSION } = require("./engraver.js");
  // House subject styles: the story's subject (not just its section) picks the engraving family.
  const subjectOf = st => {
    const t = (st.title + " " + (st.dek || "") + " " + (st.tags || []).join(" ")).toLowerCase();
    if (/\b(history|historic|anniversary|century|heritage|museum|1800s|19th)\b/.test(t)) return "history";
    if (st.cat === "sports" || /\b(playoff|football|basketball|volleyball|baseball|softball|stadium|bears|game|title)\b/.test(t)) return "sports";
    if (/\b(plant|factory|manufactur\w*|industrial|warehouse|distribution|data center|assembly)\b/.test(t)) return "manufacturing";
    if (/\b(bridge|highway|i-35|txdot|road|interchange|water|sewer|utility|airport|rail|loop|sh ?\d+)\b/.test(t)) return "infrastructure";
    if (/\b(ceo|founder|president|superintendent|chief|named|appointed|hires|leader|leadership)\b/.test(t)) return "leadership";
    if (st.cat === "government" || /\b(council|commissioners|county|city hall|election|runoff|charter|ordinance|courthouse|bond)\b/.test(t)) return "government";
    if (st.cat === "real-estate" || /\b(home|housing|apartment|mortgage|subdivision|rent|listing)\b/.test(t)) return "real-estate";
    if (st.cat === "things-to-do" || st.cat === "we-the-people" || st.cat === "education" || /\b(church|parade|festival|christmas|food drive|volunteer|school|community)\b/.test(t)) return "community";
    return "business";
  };
  const lgBig = await sharp(logo).resize(64, 64).toBuffer(), lgSm = await sharp(logo).resize(40, 40).toBuffer();
  // Engrave a source image (AI illustration or file photo) at full size and as a bolder thumbnail.
  async function engraveSet(id, buf, style, extra) {
    const big = await engrave(buf, Object.assign({ style, frame: "soft" }, extra));
    fs.writeFileSync(path.join(OUT, id + ".webp"), await sharp(Buffer.from(big), { unlimited: true }).composite([{ input: lgBig, left: 1200 - 92, top: 675 - 90 }]).webp({ quality: 74, smartSubsample: true, effort: 5 }).toBuffer());
    const sm = await engrave(buf, Object.assign({ style, frame: "soft", W: 600, H: 338 }, extra));
    fs.writeFileSync(path.join(OUT, id + "-sm.webp"), await sharp(Buffer.from(sm), { unlimited: true }).composite([{ input: lgSm, left: 600 - 54, top: 338 - 54 }]).webp({ quality: 72, smartSubsample: true, effort: 5 }).toBuffer());
  }
  // AI drawings for stories with a scene in assets/art-prompts.js (Cloudflare Workers AI, free daily allowance).
  const AIDIR = path.join(OUT, "ai-src"); fs.mkdirSync(AIDIR, { recursive: true });
  try { await require("./ai-art.js").fill({ ROOT, AIDIR, STORIES, ART, load }); } catch (e) { console.log("art: AI drawings skipped:", e.message); }
  let made = 0, photos = 0, ai = 0, borrowed = 0; const used = {}, needs = [];
  // Generic AI illustrations that can stand in for a subject (no identifiable real place or person).
  const LIB = [
    ["area-round-guide-254", "sports", ["sports"], /playoff|playoffs|area round|area-round|regional round|regional semifinals?|bi-district/],
    ["belton-south-oak-cliff-area-round", "sports", ["sports"], /football|playoff|playoffs|area-round|regional semifinals?|fcs|senior day/],
    ["valor-ctcs-title-games", "sports", ["sports"], /six-man|state title|state championship|title game|championship game/],
    ["bell-county-justice-center-annex-price", "business", ["growth", "business", "government"], /construction|build-out|files plans|filing|filings|building permit|warehouse park|expansion/],
    ["bell-county-new-home-prices", "real-estate", ["real-estate", "growth"], /housing market|housing report|home prices|homes|new homes|subdivision|homebuyers?/],
    ["mortgage-rates-711", "real-estate", ["real-estate", "markets"], /mortgage|mortgages|mortgage rates/],
    ["belton-amity-rose-closure", "infrastructure", ["growth", "government"], /road closure|road closures|lane closures?|txdot|detour|roadwork|road work|widening/],
    ["sh6-twin-bridges-closures", "infrastructure", ["growth"], /bridge|bridges|i-35|interstate|highway/],
    ["fed-december-rate-hike", "business", ["markets"], /federal reserve|the fed|interest rates|inflation|unemployment|jobs report/],
    ["nasdaq-correction-chip-selloff", "business", ["markets"], /stocks?|nasdaq|dow|s&p 500|crypto|bitcoin/],
    ["killeen-charter-amendments-pass", "government", ["government", "we-the-people"], /election|elections|runoff|runoffs|ballot|early voting|voters|charter amendments?/],
    ["killeen-isd-calendar-food-drive", "community", ["education", "we-the-people", "things-to-do"], /food drive|food pantry|food bank|donations?/],
    // lacy-lakeview-data-center-explainer is not borrowed: house standard avoids repeating cowboy imagery.
    ["temple-college-workforce-award", "manufacturing", ["education", "business"], /workforce|job training|welding|3d manufacturing|career and technical/],
    ["temple-industrial-park-2026", "manufacturing", ["growth", "business"], /plant|industrial|warehouse|distribution center|factory|logistics|manufacturer/],
    ["temple-merry-bright-contest", "community", ["things-to-do", "we-the-people"], /christmas lights|holiday lights|light display|lights contest|trail of lights|wild lights/]
  ].map(([id, subj, cat, k]) => ({ id, subj, cat, k: [new RegExp("\\b(?:" + k.source + ")\\b")] })).filter(L => fs.existsSync(path.join(ROOT, "assets/art", L.id + ".webp")));
  for (const s of STORIES) {
    const a = ART[s.id], file = path.join(OUT, s.id + ".webp"), style = (a && a.style) || subjectOf(s);
    // Recurring columns share one series image (assets/art/series/<name>.webp) until a story gets its own.
    const SERIES = [[/^wine-basics-/, "wine-series"], [/^golf-/, "golf-series"], [/^hike-/, "hike-series"], [/^baylor-.*(basketball|alabama|gonzaga|penn-state|tcu)/, "baylor-basketball"]];
    const ser = (SERIES.find(([re]) => re.test(s.id)) || [])[1], serFile = ser && path.join(ROOT, "assets/art/series", ser + ".webp");
    // Order: commissioned art, AI art drawn from the story's scene, series image, AI-drawn series image.
    const own = [path.join(ROOT, "assets/art", s.id + ".webp"), path.join(AIDIR, s.id + ".webp"), serFile, ser && path.join(AIDIR, "series-" + ser + ".webp")].find(f => f && fs.existsSync(f)) || path.join(ROOT, "assets/art", s.id + ".webp");
    if (fs.existsSync(own)) {
      // Hand-made AI illustration: engrave it into the house style (its stamped logo corner is left out).
      try {
        const key = hash(ENGINE_VERSION, style, "own", fileHash(own));
        if (reuse(s.id, key)) continue;
        await engraveSet(s.id, fs.readFileSync(own), style, { erase: [[0.8, 0.68, 0.2, 0.32]] }); manifest[s.id] = Object.assign(own === serFile || /series-/.test(own) ? { kind: "ai-engraving", style, lib: ser } : { kind: "ai-engraving", style }, { key }); ai++; }
      catch (e) { console.log("art: engraving failed for", s.id, e.message); }
      continue;
    }
    try {
      if (a && a.src) {
        const key = hash(ENGINE_VERSION, style, "photo", a.src, a.pos || "");
        if (reuse(s.id, key)) continue;
        const r = await fetch(a.src, { headers: { "User-Agent": "254TexasInsiderBuild/1.0 (https://254txinsider.com; news site)" } });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const buf = Buffer.from(await r.arrayBuffer());
        // House standard: every photo (licensed, press kit or government) is redrawn as an engraving; never shown raw.
        await engraveSet(s.id, buf, style, { pos: a.pos });
        manifest[s.id] = { kind: "photo-engraving", style, by: a.by || "", lic: a.lic || "", licUrl: a.licUrl || "", page: a.page || "", via: a.via || "Wikimedia Commons", key };
        photos++; continue;
      }
    } catch (e) { console.log("art: photo failed for", s.id, e.message, "- trying the library"); }
    // No own art and no photo: borrow the closest-matching generic AI illustration from the library,
    // cropped differently each time so neighbors don't repeat. (Place-specific images are never borrowed.)
    try {
      const t = (s.title + " " + (s.dek || "")).toLowerCase();
      // Deterministic choice (stable across builds so cached engravings stay valid): strongest keyword match,
      // ties broken by the story id, and a crop chosen by the story id.
      const hv = parseInt(hash(s.id).slice(0, 8), 16);
      const cands = LIB.filter(L => L.k.some(re => re.test(t))).map(L => ({ L, sc: 3 + (L.subj === style ? 2 : 0) + (L.cat.includes(s.cat) ? 1 : 0) }));
      const top = cands.length ? cands.filter(c => c.sc === Math.max(...cands.map(x => x.sc))) : [];
      const best = top.length ? top[hv % top.length].L : null;
      if (best) { // only images that share a subject keyword with the story
        const n = hv % 5, key = hash(ENGINE_VERSION, style, "lib", best.id, n, fileHash(path.join(ROOT, "assets/art", best.id + ".webp")));
        if (reuse(s.id, key)) { borrowed++; continue; }
        const buf = fs.readFileSync(path.join(ROOT, "assets/art", best.id + ".webp")), m = await sharp(buf).metadata();
        const cw = Math.round(m.width * 0.78), ch = Math.round(cw * 675 / 1200), ox = [0, 0.5, 1, 0.25, 0.75][n % 5], oy = [0.4, 0.2, 0.6, 0.3, 0.5][n % 5];
        // keep the stamped logo corner (bottom right) out of the crop by erasing it before cropping
        const clean = await sharp(buf).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${m.width}" height="${m.height}"><rect x="${m.width * 0.8}" y="${m.height * 0.68}" width="${m.width * 0.2}" height="${m.height * 0.32}" fill="#fff"/></svg>`) }]).toBuffer();
        const crop = await sharp(clean).extract({ left: Math.round((m.width - cw) * ox), top: Math.round((m.height - ch) * oy), width: cw, height: Math.min(ch, m.height) }).toBuffer();
        await engraveSet(s.id, crop, style, {});
        manifest[s.id] = { kind: "ai-engraving", style, lib: best.id, key }; borrowed++; continue;
      }
    } catch (e) { console.log("art: library art failed for", s.id, e.message); }
    // Nothing relevant to draw from: no image rather than a generic diagram (house standard). Listed so art can be made.
    needs.push(s.id);
  }
  // Social share images: 1200x630 JPG (the size Facebook, LinkedIn and X prefer) cut from each engraving.
  let og = 0;
  for (const id of Object.keys(manifest)) {
    const f = path.join(OUT, id + ".webp"), o = path.join(OUT, id + "-og.jpg");
    try { if (fs.existsSync(f) && (!fs.existsSync(o) || fs.statSync(o).mtimeMs < fs.statSync(f).mtimeMs)) { fs.writeFileSync(o, await sharp(f).resize(1200, 675).extract({ left: 0, top: 22, width: 1200, height: 630 }).flatten({ background: "#fff" }).jpeg({ quality: 84, mozjpeg: true }).toBuffer()); og++; } } catch (e) { console.log("art: og image failed for", id, e.message); }
  }
  if (og) console.log(`art: ${og} social share images`);
  // The 254 Portrait: engraved portraits from authorized photos, symbolic emblems otherwise.
  try {
    const { portrait } = require("./portraits.js");
    const PEOPLE = fs.existsSync(path.join(ROOT, "assets/people.js")) ? load("assets/people.js", "PEOPLE") : { items: [] };
    const PD = path.join(OUT, "portraits"); fs.mkdirSync(PD, { recursive: true });
    const pm = {}; let np = 0; const PPREV = (() => { try { return JSON.parse(fs.readFileSync(path.join(PD, "manifest.json"), "utf8")); } catch (e) { return {}; } })();
    for (const p of (PEOPLE.items || [])) {
      try {
        const f = p.photo && p.auth ? path.join(ROOT, "assets/people", p.photo) : null;
        const has = f && fs.existsSync(f), key = hash(ENGINE_VERSION, "portrait", p.kind || "", has ? fileHash(f) : "symbolic");
        if (PPREV[p.id] && PPREV[p.id].key === key && fs.existsSync(path.join(PD, p.id + ".webp")) && fs.existsSync(path.join(PD, p.id + "-icon.webp"))) { pm[p.id] = PPREV[p.id]; np++; continue; }
        const r = await portrait(p, has ? fs.readFileSync(f) : null, 640);
        fs.writeFileSync(path.join(PD, p.id + ".webp"), r.webp); fs.writeFileSync(path.join(PD, p.id + "-icon.webp"), r.icon); pm[p.id] = { symbolic: r.symbolic, key }; np++;
      } catch (e) { console.log("art: portrait failed for", p.id, e.message); }
    }
    fs.writeFileSync(path.join(PD, "manifest.json"), JSON.stringify(pm));
    console.log(`art: ${np} portraits`);
  } catch (e) { console.log("art: portraits skipped:", e.message); }
  fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest));
  if (needs.length) console.log(`art: ${needs.length} stories need source art (no image shown): ${needs.join(", ")}`);
  console.log(`art: ${reused} reused from cache (engine ${ENGINE_VERSION})`);
  console.log(`art: ${ai} AI illustrations engraved, ${borrowed} borrowed from the library, ${photos} file photos engraved, ${made} engraved plates`);
})().catch(e => { console.log("art: error", e.message); try { fs.writeFileSync(path.join(OUT, "manifest.json"), "{}"); } catch (_) {} });
