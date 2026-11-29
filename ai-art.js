// AI source drawings for stories that have no commissioned art or usable photo.
// Each story's scene (one or two sentences) lives in assets/art-prompts.js; the house prompt below wraps it.
// Images come from Cloudflare Workers AI (FLUX.2 [klein] 4B, free daily allowance) and are then engraved by art.js
// like any other source, labeled "AI-generated illustration". Generated once and kept:
//   1) .art-cache/ai-src/ (kept between Netlify builds by the art-cache plugin), 2) Netlify Blobs store "ai-art" (permanent, when available).
// Needs Netlify environment variables CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (Workers AI permission). Without them it does nothing.
const fs = require("fs"), path = require("path");
const MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const MAX_PER_BUILD = 80; // safety cap; the free allowance fits far more
const HOUSE = "Wide 16:9 editorial illustration for a Central Texas newspaper: a detailed pencil-and-ink drawing with a light watercolor wash on a pure white background. Realistic perspective, depth and lighting with strong lights and darks, contemporary setting. People are generic and seen from the side or behind, no recognizable real people, no faces in close-up. No text, no lettering, no signs with words, no logos, no brand names, no team marks. No border, no frame, no inset pictures. No cowboy hats or Western cliches. Leave the bottom-right corner simple. Scene: ";

async function blobStore() {
  try { const { getStore } = require("@netlify/blobs"); const st = getStore({ name: "ai-art" }); await st.list({ paginate: false }).catch(() => null); return st; } catch (e) { return null; }
}

async function draw(scene, seed) {
  const fd = new FormData();
  fd.append("prompt", HOUSE + scene);
  fd.append("width", "1280"); fd.append("height", "720"); fd.append("seed", String(seed));
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${MODEL}`, {
    method: "POST", headers: { Authorization: "Bearer " + process.env.CLOUDFLARE_API_TOKEN }, body: fd
  });
  const txt = await r.text();
  if (!r.ok) throw new Error("HTTP " + r.status + " " + txt.slice(0, 200));
  let j; try { j = JSON.parse(txt); } catch (e) { throw new Error("unexpected response " + txt.slice(0, 120)); }
  const b64 = (j.result && (j.result.image || j.result.images && j.result.images[0])) || j.image;
  if (!b64) throw new Error("no image in response " + txt.slice(0, 160));
  return Buffer.from(b64, "base64");
}

async function fill({ ROOT, AIDIR, STORIES, load }) {
  const f = path.join(ROOT, "assets/art-prompts.js");
  if (!fs.existsSync(f)) return;
  const P = Object.assign({}, load("assets/art-prompts.js", "ART_PROMPTS") || {});
  // Safety net so every story gets its own picture: a story with no commissioned art, no scene and no photo of its own
  // (a photo already used by an older story doesn't count) gets a scene written from its headline and summary.
  const ART = arguments[0].ART || {}, firstUse = {};
  [...STORIES].sort((a, b) => a.date.localeCompare(b.date)).forEach(s => { const a = ART[s.id]; if (a && a.src && !firstUse[a.src]) firstUse[a.src] = s.id; });
  const cutoff = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10);
  for (const s of STORIES) {
    if (P[s.id] || fs.existsSync(path.join(ROOT, "assets/art", s.id + ".webp")) || s.date < cutoff) continue;
    const a = ART[s.id]; if (a && a.src && firstUse[a.src] === s.id) continue;
    P[s.id] = ("A representative scene for a Central Texas local news story about: " + s.title + ". " + (s.dek || "")).replace(/["“”]/g, "").slice(0, 400) + " Show the setting and subject generically; no named people, no readable text or brand logos.";
  }
  const sharp = require("sharp");
  const ids = new Set(STORIES.map(s => s.id));
  // Wanted: series:<name> keys, and story ids that exist and have no commissioned art.
  const want = Object.keys(P).filter(k => k.startsWith("series:") || (ids.has(k) && !fs.existsSync(path.join(ROOT, "assets/art", k + ".webp"))));
  const file = k => path.join(AIDIR, (k.startsWith("series:") ? "series-" + k.slice(7) : k) + ".webp");
  const missing = want.filter(k => !fs.existsSync(file(k)));
  if (!missing.length) return;
  const store = await blobStore();
  let restored = 0, made = 0, failed = 0;
  const hasKeys = process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN;
  for (const k of missing) {
    const blobKey = k.replace(":", "-");
    if (store) { try { const b = await store.get(blobKey, { type: "arrayBuffer" }); if (b) { fs.writeFileSync(file(k), Buffer.from(b)); restored++; continue; } } catch (e) {} }
    if (!hasKeys || made >= MAX_PER_BUILD) continue;
    try {
      let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      const raw = await draw(P[k], h % 1000000);
      const webp = await sharp(raw).resize(1200, 675, { fit: "cover" }).webp({ quality: 88 }).toBuffer();
      fs.writeFileSync(file(k), webp); made++;
      if (store) { try { await store.set(blobKey, webp); } catch (e) {} }
    } catch (e) {
      failed++; console.log("art: AI drawing failed for", k, e.message);
      if (/HTTP 4(01|03)/.test(e.message)) { console.log("art: check CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN"); break; }
      if (/HTTP 429|neuron|quota|limit/i.test(e.message)) { console.log("art: daily free allowance reached; the rest will be drawn on the next build"); break; }
    }
  }
  console.log(`art: AI drawings: ${made} new, ${restored} restored, ${failed} failed${hasKeys ? "" : " (no Cloudflare keys set, so nothing new was drawn)"}`);
}
module.exports = { fill, HOUSE };
