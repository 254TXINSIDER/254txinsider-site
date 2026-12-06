// Converts a library picture into the WSJ-style house look: fine stipple and line work on clean white, with a
// clean rectangular edge, no dots in near-white areas (walls, sky, pavement stay paper-white) and local contrast so
// dark areas keep their detail. Originals stay in art-library/_originals/; the converted copy is what gets used.
// Usage: node art-library/wsj.js '[["art-library/_originals/<city>/<file>.jpg","art-library/<city>/<file>.jpg"]]'
//        node art-library/wsj.js all     (re-converts every picture in index.json from its original)
const path = require("path"), fs = require("fs"), R = path.join(__dirname, "..");
const sharp = require(path.join(R, "node_modules/sharp")), { engrave } = require(path.join(R, "engraver.js"));
async function wsj(src, out, { W = 1200, H = 675 } = {}) {
  // 1) Simplify: drop the AI hatching texture (median), lift local contrast (CLAHE) so shadows keep detail,
  //    then push anything near-white to pure white so light areas get no speckle.
  const { data } = await sharp(src).resize(W, H, { fit: "cover", position: "centre" }).grayscale()
    .median(5).clahe({ width: 128, height: 128, maxSlope: 2 }).raw().toBuffer({ resolveWithObject: true });
  // Tone curve: light tones (sky, clouds, walls, pavement) snap to paper white; mids and darks keep their range.
  // The upper sky also gets a gentle extra lift so cloud hatching from the source drops out.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; let v = data[i] / 255;
    const lift = y < H * 0.45 ? 0.28 * Math.pow(1 - y / (H * 0.45), 0.8) : 0;
    v = Math.min(1, v + lift);
    v = v > 0.66 ? 1 : v > 0.56 ? 0.97 + (v - 0.56) * 0.3 : Math.pow(v / 0.56, 1.2) * 0.9;
    data[i] = Math.round(v * 255);
  }
  const base = await sharp(data, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();
  // 2) Engrave: stipple + light shadow hatching + crisp contours; plain rectangular frame, no vignette.
  const svg = await engrave(base, { W, H, style: "stipple", frame: "flat", gamma: 1.2, colorAccent: false, normalize: false, contourThr: 0.95 });
  await sharp(Buffer.from(svg), { unlimited: true }).flatten({ background: "#fff" }).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
}
module.exports = { wsj };
if (require.main === module) (async () => {
  let list = process.argv[2] === "all"
    ? JSON.parse(fs.readFileSync(path.join(__dirname, "index.json"), "utf8")).items.map(i => [i.file.replace("art-library/", "art-library/_originals/"), i.file])
    : JSON.parse(process.argv[2]);
  for (const [s, o] of list) await wsj(path.join(R, s), path.join(R, o));
  console.log("converted", list.length);
})();
