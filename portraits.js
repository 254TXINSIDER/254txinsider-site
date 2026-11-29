// The 254 Portrait: signature engraved portraits for 254 Texas Insider.
// Made ONLY from an authorized reference photo (provided by the person, their organization's press kit, or with
// written permission), so the likeness is the person's own. Without one, a symbolic emblem is drawn instead:
// never an invented face for a real person. Every portrait is labeled as an editorial illustration.
const sharp = require("sharp");
const { engrave, INK, ACC } = require("./engraver.js");
const KIND = {
  executive:   { style: "portrait", ring: "double" },
  official:    { style: "portrait", ring: "double", accent: true },
  entrepreneur:{ style: "portrait", ring: "single" },
  community:   { style: "portrait", ring: "single" },
  worker:      { style: "woodcut",  ring: "single" },
  athlete:     { style: "copperplate", ring: "single", accent: true },
  guest:       { style: "portrait", ring: "orange" }
};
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
async function portrait(p, photoBuf, size = 800) {
  const k = KIND[p.kind] || KIND.community;
  let src, symbolic = false;
  if (photoBuf) {
    // Lift the background toward white so only the person is engraved (works best on plain backgrounds).
    src = await sharp(photoBuf).rotate().resize(size, size, { fit: "cover", position: "attention" }).linear(1.08, -4).toBuffer();
  } else {
    symbolic = true;
    src = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fafafa"/><stop offset="1" stop-color="#dcdcdc"/></linearGradient><radialGradient id="h" cx="0.5" cy="0.62" r="0.5"><stop offset="0" stop-color="#c4c4c4"/><stop offset="0.7" stop-color="#e6e6e6"/><stop offset="1" stop-color="#fafafa"/></radialGradient><rect width="800" height="800" fill="#fff"/><g transform="translate(400 400) scale(1.6) translate(-400 -385)">${EMBLEM[p.kind] || EMBLEM.community}</g></svg>`)).resize(size, size).png().toBuffer();
  }
  let svg = await engrave(src, { W: size, H: size, style: symbolic ? "architectural" : k.style, frame: "oval", gamma: symbolic ? 1 : 1.1, normalize: !symbolic, colorAccent: !!k.accent, scale: size / 800 });
  const c = size / 2, rr = size * 0.47;
  const ring = k.ring === "double" ? `<circle cx="${c}" cy="${c}" r="${rr}" fill="none" stroke="${INK}" stroke-width="${size / 200}"/><circle cx="${c}" cy="${c}" r="${rr - size / 70}" fill="none" stroke="${INK}" stroke-width="${size / 700}"/>`
    : k.ring === "orange" ? `<circle cx="${c}" cy="${c}" r="${rr}" fill="none" stroke="${ACC}" stroke-width="${size / 160}"/>`
    : `<circle cx="${c}" cy="${c}" r="${rr}" fill="none" stroke="${INK}" stroke-width="${size / 300}"/>`;
  svg = svg.replace("</svg>", ring + "</svg>");
  return { webp: await sharp(Buffer.from(svg)).webp({ quality: 84 }).toBuffer(), symbolic };
}
module.exports = { portrait, KIND };
