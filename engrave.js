// Engraved editorial plates for 254 Texas Insider.
// Draws an original, copperplate-style illustration (hatching, crosshatching, stippling, engraved sky) for a story,
// chosen by subject: industry, data centers, roads, construction, markets, government, schools, sports, homes,
// main-street business, wine, golf, trails and the Hill Country. Navy ink on white with one burnt-orange accent.
// These are conceptual illustrations, never depictions of a real site; the site labels them that way.
const W = 1200, H = 675, HOR = 452, INK = "#1b2a44", ACC = "#b54c17", PAPER = "#fdfcf9";

function rng(seed) { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f = n => +n.toFixed(1);

const DEFS = `<defs>
<pattern id="h1" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="${INK}" stroke-width="0.8"/></pattern>
<pattern id="h2" width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4.2" stroke="${INK}" stroke-width="1.1"/></pattern>
<pattern id="h3" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="${INK}" stroke-width="1.3"/><line x1="0" y1="0" x2="4" y2="0" stroke="${INK}" stroke-width="1.3"/></pattern>
<pattern id="hv" width="5" height="5" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="5" stroke="${INK}" stroke-width="0.9"/></pattern>
<pattern id="hh" width="5" height="5" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="5" y2="0" stroke="${INK}" stroke-width="0.9"/></pattern>
<pattern id="hx" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="9" stroke="${INK}" stroke-width="0.7"/></pattern>
<linearGradient id="skyfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0.05"/></linearGradient>
<mask id="skym"><rect x="0" y="-60" width="${W}" height="${HOR + 60}" fill="url(#skyfade)"/></mask>
<linearGradient id="grdfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.25"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
<mask id="grdm"><rect x="0" y="${HOR}" width="${W}" height="${H - HOR}" fill="url(#grdfade)"/></mask>
</defs>`;

const R = (x, y, w, h, fill, extra) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill || "none"}" stroke="${INK}" stroke-width="${extra && extra.sw || 1.4}"${extra && extra.attr ? " " + extra.attr : ""}/>`;
const P = (d, fill, sw) => `<path d="${d}" fill="${fill || "none"}" stroke="${INK}" stroke-width="${sw || 1.4}" stroke-linejoin="round"/>`;
const L = (x1, y1, x2, y2, sw, col) => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${col || INK}" stroke-width="${sw || 1.2}"/>`;

function sky(r) {
  let s = "";
  for (let y = -40; y < HOR; y += 6) s += L(30, y, W - 30, y, 0.55);
  let clouds = "";
  for (let i = 0; i < 3; i++) { const cx = 150 + r() * 900, cy = 70 + r() * 110, w = 120 + r() * 140; for (let k = 0; k < 7; k++) clouds += `<ellipse cx="${f(cx + (k - 3) * w / 8)}" cy="${f(cy + Math.sin(k) * 6)}" rx="${f(w / 6)}" ry="${f(14 + r() * 8)}" fill="${PAPER}"/>`; }
  return `<g mask="url(#skym)">${s}</g><g>${clouds}</g>`;
}
function ground() { let s = ""; for (let y = HOR + 4; y < H - 30; y += 4.5) s += L(30, y, W - 30, y, 0.6); return `<g mask="url(#grdm)">${s}</g>` + L(30, HOR, W - 30, HOR, 1.6); }
function stipple(cx, cy, rx, ry, n, r, sz) { let s = ""; for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d; const shade = (x - cx + rx) / (2 * rx); if (r() < 0.35 + shade * 0.6) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${sz || 1.3}" fill="${INK}"/>`; } return s; }
function tree(x, base, h, r) { return L(x, base, x, base - h * 0.45, 3) + stipple(x, base - h * 0.62, h * 0.42, h * 0.34, Math.round(h * 9), r, 1.4); }
function trees(r, n, y0, ymin, scale) { let s = ""; for (let i = 0; i < n; i++) { const x = 60 + r() * (W - 120); s += tree(x, y0 || HOR, (scale || 40) + r() * 30, r); } return s; }
function windows(x, y, w, h, cols, rows, fill) { let s = ""; const cw = w / cols, rh = h / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += R(x + i * cw + cw * 0.25, y + j * rh + rh * 0.22, cw * 0.5, rh * 0.5, fill || "url(#h3)", { sw: 0.8 }); return s; }

// ---------- motifs ----------
const M = {
  factory(r) {
    let s = ""; const x0 = 170, w = 720, top = 300;
    let roof = `M${x0} ${top}`; const teeth = 8, tw = w / teeth;
    for (let i = 0; i < teeth; i++) roof += ` L${f(x0 + i * tw + tw * 0.75)} ${top - 46} L${f(x0 + i * tw + tw * 0.75)} ${top} L${f(x0 + (i + 1) * tw)} ${top}`;
    s += P(roof + ` L${x0 + w} ${HOR} L${x0} ${HOR} Z`, "url(#hv)");
    for (let i = 0; i < teeth; i++) s += P(`M${f(x0 + i * tw)} ${top} L${f(x0 + i * tw + tw * 0.75)} ${top - 46} L${f(x0 + i * tw + tw * 0.75)} ${top} Z`, "url(#h2)", 1);
    s += R(x0 + 20, top + 30, w - 40, 60, PAPER, { sw: 1 }) + windows(x0 + 20, top + 30, w - 40, 60, 16, 1, "url(#h3)");
    s += R(x0 + w / 2 - 40, HOR - 70, 80, 70, "url(#h3)");
    const stacks = [960, 1010, 1060];
    stacks.forEach((x, i) => { const ht = 230 - i * 30; s += P(`M${x - 14} ${HOR} L${x - 9} ${HOR - ht} L${x + 9} ${HOR - ht} L${x + 14} ${HOR} Z`, "url(#h2)"); for (let k = 0; k < 6; k++) s += stipple(x + 30 + k * 34, HOR - ht - 30 - k * 14, 26 + k * 4, 14 + k * 2, 70, r, 1.2); });
    s += R(940, 350, 150, HOR - 350, "url(#h1)") + L(30, HOR - 6, W - 30, HOR - 6, 1);
    s += `<rect x="${x0 + w / 2 - 6}" y="${top - 88}" width="12" height="40" fill="${ACC}"/>`;
    return s + trees(r, 4, HOR, 0, 30);
  },
  datacenter(r) {
    let s = "";
    const halls = [[150, 330, 420, 90], [600, 350, 300, 70], [380, 380, 380, 72]];
    halls.forEach(([x, y, w, h]) => {
      s += P(`M${x} ${y} L${x + 40} ${y - 26} L${x + w + 40} ${y - 26} L${x + w} ${y} Z`, "url(#h1)", 1.2);
      s += P(`M${x + w} ${y} L${x + w + 40} ${y - 26} L${x + w + 40} ${y + h - 26} L${x + w} ${y + h} Z`, "url(#h3)", 1.2);
      s += R(x, y, w, h, PAPER) + `<g>${Array.from({ length: Math.floor(w / 14) }, (_, i) => L(x + 7 + i * 14, y + 10, x + 7 + i * 14, y + h - 10, 0.9)).join("")}</g>`;
      for (let i = 0; i < Math.floor(w / 60); i++) s += R(x + 20 + i * 60, y - 18, 30, 10, "url(#h2)", { sw: 0.8 });
    });
    const tx = 1040, ty = 150;
    s += P(`M${tx - 40} ${HOR} L${tx} ${ty} L${tx + 40} ${HOR}`, null, 1.6) + P(`M${tx - 60} ${ty + 50} L${tx + 60} ${ty + 50} M${tx - 45} ${ty + 90} L${tx + 45} ${ty + 90}`, null, 1.4);
    for (let y = ty + 20; y < HOR; y += 30) { const k = (y - ty) / (HOR - ty) * 40; s += L(tx - k, y, tx + k, y + 30, 0.8) + L(tx + k, y, tx - k, y + 30, 0.8); }
    s += P(`M${tx - 60} ${ty + 50} Q 700 ${ty + 120} 120 ${ty + 70} M${tx + 60} ${ty + 50} Q 1110 ${ty + 70} 1170 ${ty + 60}`, null, 0.9);
    s += `<circle cx="${tx}" cy="${ty - 6}" r="7" fill="${ACC}"/>`;
    return s + trees(r, 3, HOR, 0, 26);
  },
  road(r) {
    let s = ""; const vx = 600, vy = HOR - 40;
    s += P(`M${vx - 18} ${vy} L${vx + 18} ${vy} L${W - 40} ${H - 30} L40 ${H - 30} Z`, "url(#h1)", 1.4);
    for (let i = 0; i < 9; i++) { const t1 = i / 9, t2 = t1 + 0.05; const y1 = vy + (H - 30 - vy) * t1 * t1, y2 = vy + (H - 30 - vy) * t2 * t2; s += P(`M${vx - 2 - t1 * 10} ${f(y1)} L${vx + 2 + t1 * 10} ${f(y1)} L${vx + 2 + t2 * 10} ${f(y2)} L${vx - 2 - t2 * 10} ${f(y2)} Z`, PAPER, 0.6); }
    const by = 330; s += P(`M30 ${by} Q 600 ${by - 70} ${W - 30} ${by}`, null, 2) + P(`M30 ${by + 26} Q 600 ${by - 44} ${W - 30} ${by + 26}`, null, 2);
    s += `<path d="M30 ${by} Q 600 ${by - 70} ${W - 30} ${by} L${W - 30} ${by + 26} Q 600 ${by - 44} 30 ${by + 26} Z" fill="url(#h2)"/>`;
    [250, 420, 780, 950].forEach(x => { const yb = by + 26 - 70 * 4 * ((x - 30) / (W - 60)) * (1 - (x - 30) / (W - 60)) + 4; s += R(x - 10, yb, 20, HOR - yb, "url(#hv)"); });
    s += `<path d="M${vx - 140} ${by - 64} l26 0 l0 18 l-26 0 z" fill="${ACC}"/>` + L(vx - 140, by - 46, vx - 140, by - 30, 1.2);
    return s + trees(r, 6, HOR, 0, 22);
  },
  bridge(r) {
    let s = ""; const by = 330;
    for (let y = HOR + 6; y < H - 30; y += 7) { let d = `M30 ${y}`; for (let x = 30; x < W - 30; x += 40) d += ` q 10 ${-2 - r() * 2} 20 0 t 20 0`; s += P(d, null, 0.7); }
    s += R(30, by, W - 60, 22, "url(#h2)", { sw: 1.6 }) + L(30, by - 14, W - 30, by - 14, 1.2);
    for (let x = 50; x < W - 40; x += 18) s += L(x, by - 14, x, by, 0.8);
    [130, 360, 600, 840, 1070].forEach(x => { s += P(`M${x - 22} ${by + 22} L${x - 16} ${HOR + 30} L${x + 16} ${HOR + 30} L${x + 22} ${by + 22} Z`, "url(#hv)"); });
    for (let i = 0; i < 4; i++) { const x1 = 130 + i * 240, x2 = x1 + 240; s += P(`M${x1 + 22} ${by + 22} Q ${(x1 + x2) / 2} ${by + 120} ${x2 - 22} ${by + 22}`, null, 1.2); }
    s += `<rect x="560" y="${by - 50}" width="80" height="14" fill="${ACC}"/>`;
    return s + trees(r, 4, HOR - 4, 0, 20);
  },
  construction(r) {
    let s = "";
    const bx = 330, bw = 460, bt = 220;
    s += R(bx, bt, bw, HOR - bt, PAPER, { sw: 1.6 });
    for (let y = bt; y < HOR; y += 46) s += L(bx, y, bx + bw, y, 1.4);
    for (let x = bx; x <= bx + bw; x += 46) s += L(x, bt, x, HOR, 1.2);
    s += R(bx + bw - 138, bt + 92, 138, HOR - bt - 92, "url(#h1)", { sw: 0.8 });
    for (let x = bx; x < bx + bw; x += 46) s += L(x, bt + 46, x + 46, bt, 0.6);
    const crane = (mx, top, jl, jr, hook) => {
      let c = L(mx - 10, HOR, mx - 10, top, 1.6) + L(mx + 10, HOR, mx + 10, top, 1.6);
      for (let y = HOR; y > top; y -= 20) c += L(mx - 10, y, mx + 10, y - 20, 0.8) + L(mx - 10, y - 20, mx + 10, y - 20, 0.6);
      c += L(mx - jl, top, mx + jr, top, 1.6) + L(mx - jl, top + 14, mx + jr, top + 14, 1.2);
      for (let x = mx - jl; x < mx + jr; x += 18) c += L(x, top + 14, x + 18, top, 0.7);
      c += P(`M${mx} ${top - 40} L${mx - jl * 0.6} ${top} M${mx} ${top - 40} L${mx + jr * 0.7} ${top}`, null, 0.9) + L(mx, top - 40, mx, top, 1.6);
      c += R(mx - jl - 10, top - 4, 34, 26, "url(#h3)") + L(mx + hook, top + 14, mx + hook, top + 140, 0.9) + `<rect x="${mx + hook - 26}" y="${top + 140}" width="52" height="24" fill="${ACC}" stroke="${INK}" stroke-width="1"/>`;
      return c;
    };
    s += crane(260, 120, 120, 470, 330) + crane(930, 170, 260, 180, -120).replace(new RegExp(ACC, "g"), INK);
    return s + trees(r, 3, HOR, 0, 24);
  },
  markets(r, down) {
    let s = ""; const x0 = 140, y0 = 120, w = 920, h = 300;
    s += R(x0, y0, w, h, PAPER, { sw: 1.8 }) + R(x0 + 8, y0 + 8, w - 16, h - 16, null, { sw: 0.8 });
    for (let x = x0 + 8; x < x0 + w - 8; x += 40) s += L(x, y0 + 8, x, y0 + h - 8, 0.4);
    for (let y = y0 + 8; y < y0 + h - 8; y += 30) s += L(x0 + 8, y, x0 + w - 8, y, 0.4);
    let v = down ? 0.25 : 0.75, pts = [];
    for (let i = 0; i <= 22; i++) { v += (r() - 0.5) * 0.14 + (down ? 0.022 : -0.022); v = Math.min(0.92, Math.max(0.08, v)); pts.push([x0 + 20 + i * (w - 40) / 22, y0 + 20 + v * (h - 40)]); }
    for (let i = 0; i < pts.length; i += 2) { const bh = 30 + r() * 60; s += R(pts[i][0] - 9, y0 + h - 8 - bh, 18, bh, "url(#h2)", { sw: 0.8 }); }
    s += `<path d="M${pts.map(p => f(p[0]) + " " + f(p[1])).join(" L")} L${f(pts[pts.length - 1][0])} ${y0 + h - 8} L${f(pts[0][0])} ${y0 + h - 8} Z" fill="url(#h1)" opacity="0.7"/>`;
    s += `<path d="M${pts.map(p => f(p[0]) + " " + f(p[1])).join(" L")}" fill="none" stroke="${ACC}" stroke-width="3.2" stroke-linejoin="round"/>`;
    const lp = pts[pts.length - 1]; s += `<circle cx="${f(lp[0])}" cy="${f(lp[1])}" r="7" fill="${ACC}"/>`;
    s += R(x0 + 20, HOR - 6, w - 40, 10, "url(#h3)", { sw: 1 });
    return s;
  },
  courthouse(r) {
    let s = ""; const cx = 600, base = HOR, w = 560;
    for (let i = 0; i < 4; i++) s += R(cx - w / 2 - 20 + i * 8, base - 12 - i * 10, w + 40 - i * 16, 10, "url(#hh)", { sw: 1 });
    const ct = base - 230, cb = base - 42;
    s += R(cx - w / 2, ct, w, cb - ct, "url(#hv)", { sw: 1.4 });
    for (let i = 0; i < 8; i++) { const x = cx - w / 2 + 30 + i * ((w - 60) / 7); s += R(x - 13, ct + 6, 26, cb - ct - 6, PAPER, { sw: 1.2 }) + L(x - 4, ct + 10, x - 4, cb - 4, 0.6) + L(x + 4, ct + 10, x + 4, cb - 4, 0.6) + R(x - 17, ct, 34, 8, "url(#h2)", { sw: 1 }); }
    s += P(`M${cx - w / 2 - 20} ${ct} L${cx} ${ct - 90} L${cx + w / 2 + 20} ${ct} Z`, "url(#h1)", 1.6) + P(`M${cx - w / 2 + 20} ${ct - 6} L${cx} ${ct - 76} L${cx + w / 2 - 20} ${ct - 6} Z`, null, 0.8);
    s += R(cx - 70, ct - 150, 140, 60, "url(#hv)") + P(`M${cx - 80} ${ct - 150} A 80 80 0 0 1 ${cx + 80} ${ct - 150} Z`, "url(#h2)", 1.6);
    s += L(cx, ct - 230, cx, ct - 280, 1.4) + `<path d="M${cx} ${ct - 280} l44 8 l-44 10 z" fill="${ACC}"/>`;
    return s + tree(140, HOR, 120, r) + tree(1060, HOR, 110, r) + tree(230, HOR, 80, r) + tree(980, HOR, 76, r);
  },
  school(r) {
    let s = ""; const x0 = 260, w = 680, t = 300;
    s += R(x0, t, w, HOR - t, "url(#hv)") + P(`M${x0 - 20} ${t} L${x0 + w / 2} ${t - 60} L${x0 + w + 20} ${t} Z`, "url(#h2)", 1.4);
    for (let i = 0; i < 9; i++) { const x = x0 + 30 + i * 70; s += P(`M${x} ${t + 70} L${x} ${t + 34} A 16 16 0 0 1 ${x + 32} ${t + 34} L${x + 32} ${t + 70} Z`, "url(#h3)", 1); s += R(x, t + 96, 32, 36, "url(#h3)", { sw: 1 }); }
    const tx = 600; s += R(tx - 45, t - 200, 90, 140, PAPER, { sw: 1.6 }) + `<circle cx="${tx}" cy="${t - 150}" r="28" fill="${PAPER}" stroke="${INK}" stroke-width="1.6"/>` + L(tx, t - 150, tx, t - 170, 2) + L(tx, t - 150, tx + 14, t - 146, 2);
    s += P(`M${tx - 55} ${t - 200} L${tx} ${t - 270} L${tx + 55} ${t - 200} Z`, "url(#h2)", 1.4) + `<rect x="${tx - 9}" y="${t - 100}" width="18" height="18" fill="${ACC}"/>`;
    s += R(tx - 40, HOR - 70, 80, 70, "url(#h3)");
    return s + trees(r, 5, HOR, 0, 40);
  },
  stadium(r) {
    let s = ""; const cx = 600, cy = 470;
    for (let i = 0; i < 5; i++) { const rx = 520 - i * 50, ry = 150 - i * 18; s += `<path d="M${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}" fill="${i % 2 ? "url(#h1)" : "url(#h2)"}" stroke="${INK}" stroke-width="1.2"/>`; }
    s += `<path d="M${cx - 270} ${cy} A 270 60 0 0 1 ${cx + 270} ${cy} Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.4"/>`;
    for (let i = -4; i <= 4; i++) s += L(cx + i * 54, cy - 58 + Math.abs(i) * 6, cx + i * 60, cy, 0.7);
    [[120, 160], [1080, 160]].forEach(([x, top]) => { s += L(x - 6, cy, x, top, 1.6) + L(x + 6, cy, x, top, 1.6) + R(x - 30, top - 30, 60, 30, "url(#h3)"); for (let k = 0; k < 4; k++) s += L(x - 30 + k * 20, top - 30, x - 40 + k * 26, top - 60, 0.6); });
    s += P(`M${cx - 8} ${cy - 20} L${cx - 8} ${cy - 70} M${cx + 8} ${cy - 20} L${cx + 8} ${cy - 70} M${cx - 8} ${cy - 40} L${cx + 8} ${cy - 40}`, null, 2) + `<rect x="${cx - 40}" y="${cy - 140}" width="80" height="30" fill="${ACC}"/>`;
    return s;
  },
  homes(r) {
    let s = "";
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 175, w = 140 + r() * 20, h = 90 + r() * 40, b = HOR - (i % 2) * 6, rh = 50 + r() * 30;
      s += R(x, b - h, w, h, i % 2 ? "url(#hv)" : "url(#hh)") + P(`M${x - 12} ${b - h} L${x + w / 2} ${b - h - rh} L${x + w + 12} ${b - h} Z`, "url(#h2)", 1.4);
      s += R(x + w / 2 - 14, b - 50, 28, 50, "url(#h3)") + R(x + 14, b - h + 18, 28, 26, PAPER, { sw: 1 }) + R(x + w - 42, b - h + 18, 28, 26, PAPER, { sw: 1 });
      if (i === 3) s += `<rect x="${x + w / 2 - 14}" y="${b - 50}" width="28" height="50" fill="${ACC}"/>`;
    }
    for (let x = 40; x < W - 40; x += 16) s += L(x, HOR + 10, x, HOR + 30, 0.9);
    s += L(40, HOR + 16, W - 40, HOR + 16, 0.9) + L(40, HOR + 26, W - 40, HOR + 26, 0.9);
    return s + trees(r, 3, HOR, 0, 50);
  },
  mainstreet(r) {
    let s = ""; let x = 60;
    while (x < W - 120) {
      const w = 140 + r() * 90, h = 160 + r() * 120, t = HOR - h;
      s += R(x, t, w, h, r() < 0.5 ? "url(#hv)" : "url(#hh)") + R(x - 4, t - 14, w + 8, 14, "url(#h3)", { sw: 1 });
      s += windows(x + 10, t + 18, w - 20, h * 0.45, Math.max(2, Math.round(w / 50)), 2, PAPER);
      s += P(`M${x + 8} ${HOR - 92} L${x + w - 8} ${HOR - 92} L${x + w + 4} ${HOR - 68} L${x - 4} ${HOR - 68} Z`, "url(#hv)", 1.2);
      s += R(x + 16, HOR - 62, w - 32, 62, PAPER, { sw: 1 }) + R(x + w / 2 - 14, HOR - 62, 28, 62, "url(#h3)", { sw: 1 });
      x += w + 14;
    }
    s += `<rect x="${f(x - 220)}" y="${HOR - 120}" width="60" height="18" fill="${ACC}"/>`;
    return s;
  },
  hills(r, opt) {
    let s = "";
    const ridge = (base, amp, fill, sw) => { let d = `M30 ${base}`; for (let x = 30; x <= W - 30; x += 30) d += ` L${x} ${f(base - amp * (0.5 + 0.5 * Math.sin(x / 140 + base) ) - r() * 6)}`; return P(d + ` L${W - 30} ${HOR} L30 ${HOR} Z`, fill, sw); };
    s += ridge(330, 70, "url(#hx)", 1) + ridge(380, 60, "url(#h1)", 1.2) + ridge(420, 40, "url(#h2)", 1.4);
    const star = (cx, cy, rr) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? rr * 0.42 : rr; d += (i ? " L" : "M") + f(cx + Math.cos(a) * q) + " " + f(cy + Math.sin(a) * q); } return `<path d="${d} Z" fill="${ACC}"/>`; };
    if (opt === "wine") { for (let i = -7; i <= 7; i++) s += L(600 + i * 12, HOR - 20, 600 + i * 110, H - 30, 1.6); for (let i = -7; i <= 7; i++) for (let k = 0; k < 5; k++) { const t = (k + 1) / 6; s += stipple(600 + i * 12 + (i * 98) * t, HOR - 20 + (H - 50 - HOR) * t, 6 + 14 * t, 4 + 8 * t, 26, r, 1.2); } s += `<circle cx="1040" cy="120" r="34" fill="${ACC}"/>`; }
    else if (opt === "golf") { s += P(`M200 ${H - 40} Q 600 ${HOR - 10} 900 ${HOR + 30} Q 1100 ${HOR + 60} 1170 ${H - 50}`, "url(#hh)", 1.2); s += L(820, HOR + 36, 820, HOR - 80, 2) + `<path d="M820 ${HOR - 80} l60 14 l-60 16 z" fill="${ACC}"/>` + `<ellipse cx="820" cy="${HOR + 38}" rx="70" ry="10" fill="${PAPER}" stroke="${INK}" stroke-width="1"/>`; }
    else if (opt === "trail") { s += P(`M560 ${H - 30} Q 520 ${HOR + 60} 620 ${HOR + 10} Q 700 ${HOR - 20} 660 ${HOR - 60}`, null, 3) + P(`M640 ${H - 30} Q 560 ${HOR + 60} 650 ${HOR + 10} Q 720 ${HOR - 20} 676 ${HOR - 60}`, null, 1.4) + star(1040, 120, 30); }
    else { s += star(1040, 120, 34); const mx = 230; s += L(mx, HOR, mx, HOR - 200, 2) + L(mx - 30, HOR, mx, HOR - 200, 1.2) + L(mx + 30, HOR, mx, HOR - 200, 1.2); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += L(mx, HOR - 210, mx + Math.cos(a) * 46, HOR - 210 + Math.sin(a) * 46, 1.2); } s += `<circle cx="${mx}" cy="${HOR - 210}" r="6" fill="${INK}"/>`; }
    return s + trees(r, 7, HOR, 0, 40);
  }
};

function pick(s) {
  const t = (s.title + " " + (s.dek || "") + " " + s.id).toLowerCase();
  if (s.id.startsWith("wine-") || /\bwine|vineyard|winery/.test(t)) return ["hills", "wine"];
  if (s.id.startsWith("golf-") || /\bgolf/.test(t)) return ["hills", "golf"];
  if (s.id.startsWith("hike-") || /\btrail|hik(e|ing)\b/.test(t)) return ["hills", "trail"];
  if (s.cat === "sports") return ["stadium"];
  if (/data cent|semiconductor|\bchip|server|bitcoin|\bmeta\b/.test(t)) return ["datacenter"];
  if (/bridge|lake waco|twin bridges/.test(t)) return ["bridge"];
  if (/\bi-35\b|\bi-14\b|txdot|highway|interchange|road (work|project|widening|construction)|street closure|traffic/.test(t)) return ["road"];
  if (/mortgage|rate|gas price|unemploy|jobs report|stock|market|inflation|\bfed\b|price/.test(t) && /markets|real-estate/.test(s.cat) || s.cat === "markets") return ["markets", /dip|fall|drop|down|lower|eases?/.test(t)];
  if (/plant|manufactur|factory|industrial|warehouse|distribution|\bcan\b|superalloy|wilsonart|edc/.test(t)) return ["factory"];
  if (/construct|build(ing)?|expansion|wing|filing|permit|apartment|develop/.test(t) && s.cat !== "government") return ["construction"];
  if (s.cat === "sports") return ["stadium"];
  if (s.cat === "education") return ["school"];
  if (s.cat === "government" || s.cat === "we-the-people") return ["courthouse"];
  if (s.cat === "real-estate") return ["homes"];
  if (s.cat === "business") return ["mainstreet"];
  if (s.cat === "growth") return ["construction"];
  return ["hills"];
}

// Returns an SVG string (without the round logo, which art.js composites).
function plate(s, a, fonts) {
  const r = rng(s.id), [m, opt] = pick(s);
  const body = M[m](r, opt);
  const { serif, serifB } = fonts;
  const tp = (font, str, x, y, size, fill, anchor) => { const w = font.getAdvanceWidth(str, size); const xx = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x; return `<path d="${font.getPath(str, xx, y, size).toPathData(1)}" fill="${fill}"/>`; };
  const SEC = { business: "Business", markets: "Markets", growth: "Growth & Development", "real-estate": "Real Estate", education: "Education", government: "Government", "we-the-people": "We the People", sports: "Sports", "things-to-do": "Things to Do" };
  const cap = ((SEC[s.cat] || s.cat) + "  ·  " + (s.city || "Central Texas")).toUpperCase().split("").join(" ").replace(/ {3}/g, "   ");
  let over = "";
  if (a && a.big) {
    let size = 120; while (serifB.getAdvanceWidth(a.big, size) > 440 && size > 60) size -= 6;
    const bw = Math.max(serifB.getAdvanceWidth(a.big, size), 260) + 70, bh = size + 92;
    over += `<rect x="56" y="54" width="${f(bw)}" height="${f(bh)}" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><rect x="64" y="62" width="${f(bw - 16)}" height="${f(bh - 16)}" fill="none" stroke="${INK}" stroke-width="0.8"/>`;
    over += tp(serifB, a.big, 56 + bw / 2, 54 + size + 22, size, ACC, "middle");
    let lab = a.label || "", ls = 22; while (serif.getAdvanceWidth(lab, ls) > bw - 40 && ls > 14) ls -= 1;
    if (serif.getAdvanceWidth(lab, ls) > bw - 40) { while (lab.length > 8 && serif.getAdvanceWidth(lab + "…", ls) > bw - 40) lab = lab.slice(0, -1); lab += "…"; }
    over += tp(serif, lab, 56 + bw / 2, 54 + bh - 26, ls, INK, "middle");
  }
  const band = `<rect x="30" y="${H - 86}" width="${W - 60}" height="56" fill="${PAPER}"/>` + L(30, H - 86, W - 30, H - 86, 1.2) + L(30, H - 81, W - 30, H - 81, 0.5) + tp(serif, cap, W / 2, H - 50, 19, INK, "middle");
  const frame = `<rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="${INK}" stroke-width="0.8"/>`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${DEFS}<rect width="100%" height="100%" fill="${PAPER}"/><svg x="0" y="0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><clipPath id="inner"><rect x="30" y="30" width="${W - 60}" height="${H - 60}"/></clipPath><g clip-path="url(#inner)"><g transform="translate(0,46)">${sky(r)}${ground()}${body}</g></g></svg>${band}${over}${frame}</svg>`, motif: m };
}
module.exports = { plate, pick, W, H };

// ---------- Second generation: tonal scene -> engraving engine ----------
// The motif is rendered as a shaded grayscale scene (light from the left, gradient sky and ground),
// then engraver.js cuts it into ink lines in one of five styles. Accent shapes are re-laid in burnt orange.
const STYLE_OF = { factory: "technical", datacenter: "technical", road: "technical", bridge: "copperplate", construction: "architectural", homes: "architectural", courthouse: "architectural", mainstreet: "architectural", school: "architectural", markets: "technical", stadium: "copperplate", hills: "woodcut" };
const GRAY = { "url(#h1)": "#c9c9c9", "url(#h2)": "#8f8f8f", "url(#h3)": "#383838", "url(#hv)": "#a6a6a6", "url(#hh)": "#b9b9b9", "url(#hx)": "#d6d6d6" };
function tonalScene(s) {
  const r = rng(s.id), [m, opt] = pick(s);
  let body = M[m](r, opt);
  const accents = (body.match(/<(rect|path|circle)[^>]*fill="#b54c17"[^>]*\/>/g) || []).join("");
  for (const [k, v] of Object.entries(GRAY)) body = body.split(`"${k}"`).join(`"${v}"`);
  body = body.split(`fill="${PAPER}"`).join(`fill="#efefef"`).split(`"${ACC}"`).join(`"#2a2a2a"`);
  const sky = `<linearGradient id="tsky" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#9a9a9a"/><stop offset="0.65" stop-color="#e2e2e2"/><stop offset="1" stop-color="#f4f4f4"/></linearGradient><linearGradient id="tgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bdbdbd"/><stop offset="1" stop-color="#6e6e6e"/></linearGradient>`;
  let clouds = ""; for (let i = 0; i < 4; i++) { const cx = 120 + r() * 960, cy = 40 + r() * 150, w = 140 + r() * 180; for (let k = 0; k < 6; k++) clouds += `<ellipse cx="${f(cx + (k - 2.5) * w / 7)}" cy="${f(cy + Math.sin(k * 1.3) * 8)}" rx="${f(w / 5)}" ry="${f(16 + r() * 10)}" fill="#f7f7f7"/>`; }
  const shadow = `<ellipse cx="640" cy="${HOR + 14}" rx="520" ry="22" fill="#000" opacity="0.18"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${sky}</defs><rect width="${W}" height="${HOR}" fill="url(#tsky)"/>${clouds}<rect y="${HOR}" width="${W}" height="${H - HOR}" fill="url(#tgr)"/>${shadow}${body}</svg>`;
  return { svg, accents, motif: m, style: STYLE_OF[m] || "copperplate" };
}
const CAT_STYLE = { government: "architectural", education: "architectural", "we-the-people": "architectural", sports: "copperplate", "things-to-do": "woodcut", business: "copperplate", growth: "copperplate", "real-estate": "architectural", markets: "technical" };
// Final composition. layouts: "plate" (framed, caption band), "vignette" (oval fade, caption below), "bleed" (soft edges, no frame).
async function makePlate(s, a, fonts, photoBuf) {
  const sharp = require("sharp"), { engrave } = require("./engraver.js");
  const { serif, serifB } = fonts, r = rng(s.id + "L");
  const tp = (font, str, x, y, size, fill, anchor) => { const w = font.getAdvanceWidth(str, size); const xx = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x; return `<path d="${font.getPath(str, xx, y, size).toPathData(1)}" fill="${fill}"/>`; };
  const SEC = { business: "Business", markets: "Markets", growth: "Growth & Development", "real-estate": "Real Estate", education: "Education", government: "Government", "we-the-people": "We the People", sports: "Sports", "things-to-do": "Things to Do" };
  let src, style, motif, accents = "", layout;
  if (photoBuf) { src = photoBuf; style = (a && a.style) || CAT_STYLE[s.cat] || "copperplate"; motif = "photo"; layout = "bleed"; }
  else { const t = tonalScene(s); src = await sharp(Buffer.from(t.svg)).png().toBuffer(); style = (a && a.style) || t.style; motif = t.motif; accents = t.accents; layout = r() < 0.5 ? "plate" : "vignette"; }
  const showNum = a && a.big && /markets|real-estate|growth|business/.test(s.cat);
  if (showNum && layout === "vignette") layout = "plate";
  const frameKind = layout === "vignette" ? "oval" : "soft";
  let svg = await engrave(src, { style, frame: frameKind, pos: a && a.pos, seed: s.id.length * 13 });
  const capTxt = ((SEC[s.cat] || s.cat) + "  ·  " + (s.city || "Central Texas")).toUpperCase().split("").join(" ");
  let over = photoBuf ? "" : `<g opacity="0.92">${accents}</g>`;
  if (layout === "plate") over += `<rect x="0" y="${H - 66}" width="${W}" height="66" fill="#fff"/>` + L(40, H - 66, W - 40, H - 66, 1.4) + L(40, H - 61, W - 40, H - 61, 0.5) + tp(serif, capTxt, W / 2, H - 26, 18, "#16243d", "middle") + `<rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="#16243d" stroke-width="2"/>`;
  else if (layout === "vignette") over += tp(serif, capTxt, W / 2, H - 22, 17, "#16243d", "middle");
  if (showNum) {
    let size = 116; while (serifB.getAdvanceWidth(a.big, size) > 430 && size > 60) size -= 6;
    const bw = Math.max(serifB.getAdvanceWidth(a.big, size), 250) + 70, bh = size + 90;
    over += `<rect x="40" y="40" width="${f(bw)}" height="${f(bh)}" fill="#fff" stroke="#16243d" stroke-width="2"/><rect x="47" y="47" width="${f(bw - 14)}" height="${f(bh - 14)}" fill="none" stroke="#16243d" stroke-width="0.8"/>`;
    over += tp(serifB, a.big, 40 + bw / 2, 40 + size + 20, size, ACC, "middle");
    let lab = a.label || "", ls = 21; while (serif.getAdvanceWidth(lab, ls) > bw - 40 && ls > 14) ls -= 1;
    if (serif.getAdvanceWidth(lab, ls) > bw - 40) { while (lab.length > 8 && serif.getAdvanceWidth(lab + "…", ls) > bw - 40) lab = lab.slice(0, -1); lab += "…"; }
    over += tp(serif, lab, 40 + bw / 2, 40 + bh - 24, ls, "#16243d", "middle");
  }
  svg = svg.replace("</svg>", over + "</svg>");
  return { svg, motif, style, layout };
}
module.exports.makePlate = makePlate;
module.exports.tonalScene = tonalScene;
