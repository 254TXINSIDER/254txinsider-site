// 254 Texas Insider static site builder. Netlify runs `node build.js` and publishes /dist.
// To add a story: edit assets/stories.js (and add assets/art/<id>.webp). Everything else is generated.
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = __dirname, OUT = path.join(ROOT, "dist");
const SITE = "https://254txinsider.com", NAME = "254 Texas Insider", TAG = "The Pulse of the 254";
const DESC = "Independent news for Central Texas: business, growth, real estate, government, schools, sports and things to do in Waco, Temple, Killeen and Belton.";
const SOC = { youtube: "https://www.youtube.com/@254txinsider", tiktok: "https://www.tiktok.com/@254.texas.insider", instagram: "https://www.instagram.com/254texasinsider", facebook: "https://www.facebook.com/profile.php?id=61594348517050" };
const SECTIONS = [
  ["latest", "Latest", "Latest News", "Everything new across the 254: Waco, Temple, Killeen, Belton and the rest of Central Texas."],
  ["business", "Business", "Business & Economic Development", "The business journal for the 254: openings, expansions, jobs, deals and development across Waco, Temple, Killeen, Belton, Harker Heights, Copperas Cove and all of Central Texas."],
  ["markets", "Markets", "Markets & Rates", "Stocks, interest rates, mortgage rates and the numbers that move Central Texas wallets."],
  ["growth", "Growth", "Growth & Development", "Central Texas growth and development: roads, construction and the projects changing the 254."],
  ["real-estate", "Real Estate", "Real Estate & Housing", "Today's mortgage rates, home prices and inventory for Killeen-Temple, Waco and Austin, what it means for 254 buyers, sellers and homeowners, plus commercial land and development news."],
  ["education", "Education", "Education & Workforce", "Central Texas schools, colleges and the workforce pipeline in Killeen, Temple, Belton and Waco."],
  ["government", "Government", "Government & Politics", "Bell County and McLennan County government: city councils, commissioners courts and elections."],
  ["we-the-people", "We the People", "We the People", "Plain-English explainers on how local government works in Waco, Temple, Killeen and Belton."],
  ["sports", "Sports", "Sports & Community", "High school and college sports across the 254, including Baylor, UMHB and Tarleton State, plus community news and good causes."],
  ["things-to-do", "Things to Do", "Things to Do", "The go-to guide for Temple, Belton, Salado and Waco: events this week, things to do with kids, date night ideas and nightlife."],
  ["podcast", "Podcast", "254 Texas Insider Podcast", "Conversations with the business owners, builders and leaders shaping Central Texas."]
];
const SEC = {}; SECTIONS.forEach(s => SEC[s[0]] = { key: s[0], short: s[1], name: s[2], desc: s[3] });

// ---------- load stories ----------
// Data files that fail to load would ship empty pages, so the SEO check reports them and the build fails.
const DATA_ERRORS = [], dataErr = (f, e) => { DATA_ERRORS.push(`assets/${f} did not load: ${e.message}`); console.log(f + ":", e.message); };
const sandbox = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/stories.js"), "utf8"), sandbox);
const TODAY_CT = process.env.PREVIEW_DATE || new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" }); // stories dated in the future stay hidden until that morning
// FOCUS (Jake, Dec. 29, 2026): full community news site again, like WilCo TX Insider: business, growth, real estate, markets,
// government, education, sports, things to do and community. Paths still listed in CUT_PATHS stay off and redirect to the homepage.
const CUT_CATS = []; // Dec. 29, 2026: Jake restored the full community model (like WilCo TX Insider); all sections are back.
const CUT_PATHS = ["christmas-lights"]; // still off: Christmas lights season is over (refresh assets/holiday.js each November, then remove)
// Stories taken down in the Dec. 1, 2026 originality review (retold another outlet's reporting); each redirects to the closest page.
const REMOVED_STORIES = {"murphy-usa-killeen-1023-s-fort-hood-street-1-million": "/coming-to-the-254/", "estes-temple-terminal-renovation-1-3-million": "/", "jaguar-bess-axtell-battery-storage-operations-building": "/","black-rock-coffee-killeen-stan-schlueter-inspection": "/coming-to-the-254/", "polmer-ttx03-temple-data-center-197-million": "/", "killeen-council-gonzalez-resigns-district-1": "/local-government/", "copperas-cove-place-7-runoff-withdrawal": "/local-government/", "waco-historic-church-2nd-and-clay-venue": "/", "waco-closures-jakes-tea-house-milk-bottle-nicolas-matthew": "/coming-to-the-254/", "mclennan-county-travis-letter-plaque-courthouse": "/", "klean-kuts-n-kicks-killeen-barbershop-sneaker-restoration": "/", "uss-doris-miller-navy-no-plans-rename-keel-dec-5": "/", "wolfs-auto-repair-riesel-fire-still-open": "/", "nidal-hasan-stay-hearing-nov-30-dec-3-execution": "/news/nidal-hasan-execution-stay-killeen-isd-closed-dec-3/", "killeen-impact-fees-update-developers-push-back": "/news/killeen-water-wastewater-impact-fees-dec-8-vote/", "temple-sales-tax-november-2026-up-17-percent-killeen": "/", "queen-hair-salon-copperas-cove-drame-sisters": "/coming-to-the-254/", "killeen-cove-heights-business-roundup-nov-2026": "/coming-to-the-254/", "bell-county-councils-roundup-nov-20": "/local-government/", "waco-school-leaders-legislature-wish-list": "/", "thanksgiving-2026-trash-pickup-closures-254": "/"};
const CUT_STORIES = sandbox.window.STORIES.filter(s => CUT_CATS.includes(s.cat)).map(s => s.id);
const ALL = sandbox.window.STORIES.filter(s => !CUT_CATS.includes(s.cat) && !REMOVED_STORIES[s.id]).filter(s => !s.date || s.date <= TODAY_CT).slice().sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
const hasArt = id => fs.existsSync(path.join(ROOT, "assets/art", id + ".webp"));
// Generated art from art.js (photos with credits and graphic cards) lives in .art-cache
const ACACHE = path.join(ROOT, ".art-cache");
const AMAN = fs.existsSync(path.join(ACACHE, "manifest.json")) ? JSON.parse(fs.readFileSync(path.join(ACACHE, "manifest.json"), "utf8")) : {};
const hasGen = id => AMAN[id] && fs.existsSync(path.join(ACACHE, id + ".webp"));
const hasSm = id => fs.existsSync(path.join(ACACHE, id + "-sm.webp"));
const hasOg = id => AMAN[id] && fs.existsSync(path.join(ACACHE, id + "-og.jpg"));
ALL.forEach(s => { s.url = "/news/" + s.id + "/"; s.art = hasArt(s.id) || hasGen(s.id) ? "/assets/art/" + s.id + ".webp" : null; s.thumb = s.art && hasGen(s.id) && hasSm(s.id) ? "/assets/art/" + s.id + "-sm.webp" : s.art; s.artInfo = hasGen(s.id) ? AMAN[s.id] : hasArt(s.id) ? { kind: "illustration" } : null; });
const BIZ = ["business", "growth", "real-estate"];
const inCat = k => ALL.filter(s => s.cat === k);
const inSec = k => k === "business" ? ALL.filter(s => BIZ.includes(s.cat))
  : k === "real-estate" ? ALL.filter(s => s.cat === "real-estate" || s.cat === "growth" || (s.also || []).includes("real-estate"))
  : inCat(k);
// ---------- housing dashboard ----------
const msb = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/market.js"), "utf8"), msb);
const MK = msb.window.MARKET;
const esb = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/events.js"), "utf8"), esb);
const EV = esb.window.EVENTS;
const fmtN = (v, u) => typeof v === "string" ? v : u === "$" ? "$" + Math.round(v).toLocaleString("en-US") : (Number.isInteger(v) ? v.toLocaleString("en-US") : String(v));
const chg = (p, note) => p === null || p === undefined ? (note ? `<small>${esc(note)}</small>` : "") : `<small class="${p < 0 ? "dn" : "up"}">${p > 0 ? "▲" : p < 0 ? "▼" : ""} ${Math.abs(p).toFixed(1)}% vs. last year${note ? " · " + esc(note) : ""}</small>`;
const srcA = s => `<a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a>`;
function rateCards() {
  const R = MK.rates, c = r => `<div class="rcard"><span class="lbl">${esc(r.label)}</span><b>${r.v.toFixed(2)}%</b>${r.prev !== undefined ? `<small class="${r.v > r.prev ? "up" : "dn"}">${r.v > r.prev ? "▲" : "▼"} from ${r.prev.toFixed(2)}% last week · ${r.yearAgo.toFixed(2)}% a year ago</small>` : `<small class="${r.chg > 0 ? "up" : "dn"}">${r.chg > 0 ? "▲" : r.chg < 0 ? "▼" : "•"} ${Math.abs(r.chg).toFixed(2)} from prior day</small>`}<span class="asof">${esc(r.asOf)} · ${srcA(r.src)}</span></div>`;
  return `<div class="rates">${[R.daily, R.weekly, R.daily15, R.weekly15].map(c).join("")}</div>`;
}
// [label, realtor.com slug, zillow slug]
const HS_AREAS = [
  ["All of Bell County", "Bell-County_TX", "bell-county-tx"], ["All of McLennan County", "McLennan-County_TX", "mclennan-county-tx"],
  ["Temple", "Temple_TX", "temple-tx"], ["Killeen", "Killeen_TX", "killeen-tx"], ["Belton", "Belton_TX", "belton-tx"], ["Harker Heights", "Harker-Heights_TX", "harker-heights-tx"],
  ["Nolanville", "Nolanville_TX", "nolanville-tx"], ["Salado", "Salado_TX", "salado-tx"], ["Troy", "Troy_TX", "troy-tx"],
  ["Waco", "Waco_TX", "waco-tx"], ["Hewitt", "Hewitt_TX", "hewitt-tx"], ["Woodway", "Woodway_TX", "woodway-tx"], ["Robinson", "Robinson_TX", "robinson-tx"],
  ["Lorena", "Lorena_TX", "lorena-tx"], ["China Spring", "China-Spring_TX", "china-spring-tx"], ["McGregor", "McGregor_TX", "mcgregor-tx"],
  ["Copperas Cove (Coryell Co.)", "Copperas-Cove_TX", "copperas-cove-tx"]
];
const hsUrl = (site, i, mode) => { const a = HS_AREAS[i];
  return site === "realtor" ? (mode === "rent" ? `https://www.realtor.com/apartments/${a[1]}` : `https://www.realtor.com/realestateandhomes-search/${a[1]}`)
    : (mode === "rent" ? `https://www.zillow.com/${a[2]}/rentals/` : `https://www.zillow.com/${a[2]}/`); };
// Reduced-rate senior housing in the 254. HUD = rent based on income (usually about 30%); TC = tax-credit senior community with reduced rents for income-qualified renters.
// Sources: HUD Multifamily Assisted / Section 202 and LIHTC databases (Jan 2026). Phone numbers from HUD records or the property.
const SENIOR_AFF = [
  ["Bell", "Golden Haven Apartments", "505 N 2nd St, Temple", "254-773-2009", "HUD"],
  ["Bell", "Country Lane Seniors–Temple Community", "2916 Country Lane Dr, Temple", "", "TC"],
  ["Bell", "The Grand Reserve Seniors–Temple Community", "2816 Country Lane Dr, Temple", "", "TC"],
  ["Bell", "Chisholm Trail Senior Village", "1003 W Martin Luther King Jr Ave, Belton", "", "TC"],
  ["McLennan", "North Crest Court", "4200 N 19th St, Waco", "254-757-2242", "HUD"],
  ["McLennan", "North Crest Creekside", "2001 Stewart Dr, Waco", "254-757-2242", "HUD"],
  ["McLennan", "Brook Oaks Senior Residences (62+)", "1725 Colcord Ave, Waco", "254-754-6000", "HUD"],
  ["McLennan", "Dripping Springs Senior Village", "2405 J J Flewellen Rd, Waco", "", "TC"],
  ["McLennan", "McGregor Seniors Apartments", "1007 S Madison St, McGregor", "", "TC"],
  ["Coryell", "Exchange Sunshine Home", "1103 Leonhard St, Copperas Cove", "254-542-6000", "HUD"],
  ["Milam", "Milam Senior Estates", "1100 N Crockett Ave, Cameron", "", "TC"],
  ["Milam", "Hunters Chase Senior Apartments", "1501 E Belton Ave, Rockdale", "", "TC"],
  ["Bosque", "Clifton Housing Authority (senior units)", "607 N Avenue K, Clifton", "254-675-8294", "HUD"],
  ["Erath", "Stephenville Crossing", "1300 W Hyman St, Stephenville", "254-965-6964", "HUD"],
  ["Erath", "Bunker Hill Senior Village", "1801 W Lingleville Rd, Stephenville", "", "TC"]
];
const HELP_LINES = [
  ["Bell, Coryell, Lampasas, Milam, Hamilton", "Area Agency on Aging of Central Texas / Aging & Disability Resource Center", "1-855-937-2372", "https://ctcog.org/aging/"],
  ["McLennan, Bosque, Falls, Hill", "Area Agency on Aging of the Heart of Texas", "254-292-1800", "https://www.hotcogtx.gov/health-and-human-services/area-agency-on-aging"],
  ["Temple & Belton", "Central Texas Housing Consortium (Temple & Belton housing authorities)", "254-773-2009", ""],
  ["Killeen", "Killeen Housing Authority", "254-634-5243", ""],
  ["Waco", "Waco Housing Authority & Affiliates", "254-752-0324", "https://www.wacopha.org"],
  ["Anywhere in Texas", "2-1-1 Texas (free help line for housing, rent and utility help)", "2-1-1", "https://www.211texas.org"]
];
const tel = p => p === "2-1-1" ? "211" : p.replace(/[^0-9]/g, "");
// Fort Hood (Fort Hood, TX MHA TX286) 2026 BAH, monthly, effective Jan. 1, 2026. Source: DTMO rates as published by milpaytools.com; confirm at DTMO.
const BAH = { year: 2026, mha: "Fort Hood, TX (TX286)", rows: [["E-4", 1662, 1374], ["E-5", 1695, 1530], ["E-6", 1920, 1626], ["E-7", 2070, 1668], ["E-8", 2238, 1746], ["W-2", 2139, 1743], ["O-2", 1917, 1689], ["O-3", 2340, 1833], ["O-4", 2577, 2076], ["O-5", 2748, 2169]] };
const PRO_SLOTS = [["Realtor · Bell County", "🏡"], ["Realtor · McLennan County", "🏡"], ["Mortgage lender", "🏦"], ["Title company", "📜"], ["Home inspector", "🔍"], ["Home builder", "🏗️"], ["Insurance agent", "🛡️"], ["Property management", "🔑"]];
function localPros() {
  const cats = PRO_SLOTS.map(p => p[0]).concat(["Other home service"]);
  return `<div class="pros" id="local-pros"><div class="pros-head"><h2>Featured Local Pros</h2><span>Founding sponsor spots open</span></div>
<p class="pros-sub">Put your business in front of Central Texas buyers, sellers and homeowners right when they're making a move. One spot per category.</p>
<div class="pros-grid">${PRO_SLOTS.map(p => `<div class="pro-slot"><span class="pro-ico">${p[1]}</span><b>${esc(p[0])}</b><span>Your business here</span><a class="btn" href="#pros-form" data-cat="${esc(p[0])}">Claim this spot</a></div>`).join("")}</div>
<form class="pros-form" id="pros-form" name="sponsor" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/"><input type="hidden" name="form-name" value="sponsor"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<h3>Claim a spot or ask about rates</h3><div class="pf-row"><label>Your name <input name="name" required></label><label>Business name <input name="business" required></label><label>Category <select name="category" id="pf-cat">${cats.map(c => `<option>${esc(c)}</option>`).join("")}</select></label><label>Phone <input name="phone" type="tel"></label><label>Email <input name="email" type="email" required></label><label>Website <input name="website" placeholder="optional"></label></div><label class="pf-msg">Anything we should know? <textarea name="message" rows="3" placeholder="Areas you serve, what you'd like to promote..."></textarea></label><button class="btn" type="submit">Send, we'll call you</button><p class="hs-note">Sponsored listings are marked "Sponsored." ${NAME} does not endorse any business.</p></form></div>`;
}
// ---------- 254 Scoreboard ----------
const ssb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/scores.js"), "utf8"), ssb); } catch (e) { dataErr("scores.js", e); }
const SC = ssb.window.SCORES || { updated: "", sports: [] };
const sbDate = d => { const x = new Date(d + "T12:00:00"); return x.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Chicago" }); };
const STATUS = { playoffs: ["Playoffs", "sb-po"], season: ["In season", "sb-in"], off: ["Off season", "sb-off"] };
function sbGame(x) {
  const done = x.s1 !== undefined && x.s1 !== null && x.s1 !== "";
  const w = done && Number(x.s1) > Number(x.s2), l = done && Number(x.s1) < Number(x.s2);
  return `<div class="sb-game${done ? (w ? " win" : l ? " loss" : "") : " up"}" data-lv="${esc(x.lv || "HS")}"><div class="sb-meta"><span>${sbDate(x.d)}</span>${x.lv === "College" ? '<span class="sb-lv">College</span>' : ""}${x.note ? `<span>${esc(x.note)}</span>` : ""}</div>
<div class="sb-line"><b>${schoolFor(x.t1) ? `<a href="${schoolFor(x.t1).url}">${esc(x.t1)}</a>` : esc(x.t1)}</b>${done ? `<span class="sb-s">${esc(x.s1)}</span>` : ""}</div><div class="sb-line"><span>${esc(x.t2)}</span>${done ? `<span class="sb-s">${esc(x.s2)}</span>` : ""}</div>
${done ? `<div class="sb-res">${w ? "W" : l ? "L" : "T"} · Final</div>` : `<div class="sb-res">${esc(x.time || "Time TBA")}${x.where ? " · " + esc(x.where) : ""}</div>`}</div>`;
}
function sbSport(s) {
  const st = STATUS[s.status] || STATUS.off;
  const tr = s.tracker;
  const tracker = tr ? `<div class="sb-tracker"><h4>🏆 Playoff tracker <span>${esc(tr.round || "")}${tr.next ? " · Next: " + esc(tr.next) : ""}</span></h4>
<div class="sb-cols"><div><h5>Still alive (${tr.alive.length})</h5><ul>${tr.alive.map(a => `<li><b>${schoolFor(a.t) ? `<a href="${schoolFor(a.t).url}">${esc(a.t)}</a>` : esc(a.t)}</b>${a.c ? ` <em>${esc(a.c)}</em>` : ""}${a.r ? ` (${esc(a.r)})` : ""}<span>${esc(a.n)}</span></li>`).join("")}</ul></div>
<div><h5>Season over</h5><ul class="sb-out">${tr.out.map(a => `<li><b>${esc(a.t)}</b>${a.r ? ` (${esc(a.r)})` : ""}<span>${esc(a.n)}</span></li>`).join("")}</ul></div></div></div>` : "";
  const games = (s.games || []).slice().sort((a, b) => b.d.localeCompare(a.d)), up = (s.up || []).slice().sort((a, b) => a.d.localeCompare(b.d));
  const body = s.status === "off" ? `<p class="sb-when">${esc(s.when || "Off season.")}</p>` :
    `${s.note ? `<p class="sb-note">${esc(s.note)}</p>` : ""}${tracker}${up.length ? `<h5 class="sb-h">Upcoming</h5><div class="sb-grid">${up.map(sbGame).join("")}</div>` : ""}${games.length ? `<h5 class="sb-h">Latest scores</h5><div class="sb-grid">${games.map(sbGame).join("")}</div>` : ""}${!up.length && !games.length && !tr && !s.note ? '<p class="sb-when">Scores will show up here as they come in.</p>' : ""}`;
  return `<section class="sb-sport ${st[1]}" id="sb-${esc(s.k)}" data-k="${esc(s.k)}" data-g="${esc(s.g)}" data-st="${esc(s.status)}"><div class="sb-head"><h3>${esc(s.n)}</h3><span class="sb-g">${esc(s.g)}</span><span class="sb-badge">${st[0]}</span><span class="sb-season">${esc(s.season)}</span></div>${body}</section>`;
}
function scoreboard(compact) {
  const order = { playoffs: 0, season: 1, off: 2 };
  const list = SC.sports.slice().sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3));
  if (compact) {
    const live = list.filter(s => s.status !== "off");
    return `<div class="sb sb-compact"><div class="sb-top"><h2 class="list-head">254 <span>Scoreboard</span></h2><a class="btn" href="/scoreboard/">Full scoreboard &amp; playoff tracker →</a></div>${live.filter(s => s.status === "playoffs" && s.tracker).map(s => `<p class="sb-strip"><b>${esc(s.n)} playoffs:</b> ${s.tracker.alive.length} area teams still alive. ${esc(s.tracker.round || "")}</p>`).join("")}<p class="sb-strip">In season now: ${live.map(s => `<a href="/scoreboard/#sb-${esc(s.k)}">${esc(s.n)}</a>`).join(" · ")}</p></div>`;
  }
  return `<div class="sb"><div class="sb-filters"><div class="tdo-chips" id="sb-gender"><button class="chip on" data-v="all">All</button><button class="chip" data-v="Boys">Boys</button><button class="chip" data-v="Girls">Girls</button></div>
<div class="tdo-chips" id="sb-sport"><button class="chip on" data-v="all">All sports</button><button class="chip" data-v="live">In season</button>${list.map(s => `<button class="chip" data-v="${esc(s.k)}">${esc(s.n)}</button>`).join("")}</div></div>
<p class="sb-upd">Updated ${SC.updated ? sbDate(SC.updated) : ""}. Covering Bell, McLennan, Coryell and Lampasas county schools plus Baylor, UMHB, Tarleton, Temple College, McLennan (MCC), Hill College, Ranger College and Cisco College. <a href="/contact/?topic=tip">Send us a score</a>.</p>
${SPORTS_SPONSOR("Central Texas", "254 Scoreboard presented by: your business here")}${list.map(sbSport).join("")}${schoolIndex()}${SPORTS_SPONSOR("Central Texas", "Player of the Week presented by: your business here")}</div>`;
}
// ---------- School pages + sports sponsor spots ----------
// [slug, name, city, level, match regex (team names in scores.js and sports story titles)]
const SCHOOLS = [
  ["temple", "Temple High School", "Temple", "HS", /^Temple( High)?$/, /\bTemple (High|Wildcats)\b/],
  ["belton", "Belton High School", "Belton", "HS", /^Belton( High)?$/, /^Belton\b|(?<!Lake )\bBelton (High|Tigers)\b/],
  ["lake-belton", "Lake Belton High School", "Temple", "HS", /Lake Belton/],
  ["killeen", "Killeen High School", "Killeen", "HS", /^Killeen( High)?$/, /\bKilleen (High|Kangaroos)\b/],
  ["shoemaker", "Shoemaker High School", "Killeen", "HS", /Shoemaker/],
  ["ellison", "Ellison High School", "Killeen", "HS", /Ellison/],
  ["chaparral", "Chaparral High School", "Killeen", "HS", /Chaparral/],
  ["harker-heights", "Harker Heights High School", "Harker Heights", "HS", /Harker Heights/],
  ["copperas-cove", "Copperas Cove High School", "Copperas Cove", "HS", /Copperas Cove/],
  ["salado", "Salado High School", "Salado", "HS", /Salado/],
  ["academy", "Academy High School", "Little River-Academy", "HS", /^Academy$|Little River-Academy/],
  ["holland", "Holland High School", "Holland", "HS", /^Holland$/],
  ["rogers", "Rogers High School", "Rogers", "HS", /^Rogers$/],
  ["troy", "Troy High School", "Troy", "HS", /^Troy$/],
  ["moody", "Moody High School", "Moody", "HS", /^Moody$/],
  ["gatesville", "Gatesville High School", "Gatesville", "HS", /Gatesville/],
  ["lampasas", "Lampasas High School", "Lampasas", "HS", /Lampasas/],
  ["waco", "Waco High School", "Waco", "HS", /^Waco( High)?$/, /\bWaco High\b/],
  ["university", "University High School", "Waco", "HS", /^(Waco )?University$/],
  ["midway", "Midway High School", "Woodway", "HS", /Midway/],
  ["china-spring", "China Spring High School", "China Spring", "HS", /China Spring/],
  ["la-vega", "La Vega High School", "Bellmead", "HS", /La Vega/],
  ["robinson", "Robinson High School", "Robinson", "HS", /^Robinson$/],
  ["lorena", "Lorena High School", "Lorena", "HS", /Lorena/],
  ["mcgregor", "McGregor High School", "McGregor", "HS", /McGregor/],
  ["connally", "Connally High School", "Waco", "HS", /Connally/],
  ["crawford", "Crawford High School", "Crawford", "HS", /^Crawford$/],
  ["axtell", "Axtell High School", "Axtell", "HS", /Axtell/],
  ["bremond", "Bremond High School", "Bremond", "HS", /Bremond/],
  ["rosebud-lott", "Rosebud-Lott High School", "Rosebud", "HS", /Rosebud-Lott/],
  ["cameron-yoe", "Cameron Yoe High School", "Cameron", "HS", /Cameron Yoe/],
  ["aquilla", "Aquilla High School", "Aquilla", "HS", /Aquilla/],
  ["oglesby", "Oglesby High School", "Oglesby", "HS", /Oglesby/],
  ["mount-calm", "Mount Calm High School", "Mount Calm", "HS", /Mount Calm/],
  ["valor-prep", "Valor Prep", "Waco", "HS", /Valor/],
  ["central-texas-christian", "Central Texas Christian School", "Temple", "HS", /Central Texas Christian/],
  ["baylor", "Baylor University", "Waco", "College", /Baylor/],
  ["umhb", "Mary Hardin-Baylor (UMHB)", "Belton", "College", /UMHB|Mary Hardin-Baylor/],
  ["tarleton", "Tarleton State University", "Stephenville", "College", /Tarleton/],
  ["temple-college", "Temple College", "Temple", "College", /Temple College/],
  ["mclennan", "McLennan Community College", "Waco", "College", /McLennan|\bMCC\b/],
  ["hill-college", "Hill College", "Hillsboro", "College", /Hill College/],
  ["ranger-college", "Ranger College", "Ranger", "College", /Ranger College/],
  ["cisco-college", "Cisco College", "Cisco", "College", /Cisco College/]
].map(([slug, name, city, lv, rx, srx]) => ({ slug, name, city, lv, rx, srx: srx || rx, url: "/scoreboard/" + slug + "/" }));
const schoolFor = t => SCHOOLS.find(s => s.rx.test(t || ""));
const SPORTS_SPONSOR = (where, label) => `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>${label}</b><span>Put your business in front of every family following ${esc(where)} sports. One sponsor per spot.</span></div><a class="btn" href="/sports/#sports-sponsor">Claim this spot</a></div>`;
const SPORTS_SPONSOR_FORM = `<form class="pros-form" id="sports-sponsor" name="sports-sponsor" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/"><input type="hidden" name="form-name" value="sports-sponsor"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<h3>Sponsor 254 sports</h3><p class="pros-sub">Get your business in front of the parents, grandparents and fans following Central Texas teams every week. Sponsored spots are clearly marked and never affect our coverage.</p>
<div class="pf-row"><label>Your name <input name="name" required></label><label>Business <input name="business" required></label><label>Interested in <select name="spot"><option>254 Scoreboard presenting sponsor</option><option>A school's page (name the school below)</option><option>Player of the Week sponsor</option><option>Sports &amp; Community section sponsor</option></select></label><label>School (if any) <input name="school" placeholder="Belton, Temple, Lorena..."></label><label>Phone <input name="phone" type="tel"></label><label>Email <input name="email" type="email" required></label></div>
<label class="pf-msg">Anything else? <textarea name="message" rows="3"></textarea></label><button class="btn" type="submit">Send, we'll call you</button></form>`;
function schoolData(sc) {
  const out = [];
  for (const sp of SC.sports) {
    const g = (sp.games || []).filter(x => sc.rx.test(x.t1)), u = (sp.up || []).filter(x => sc.rx.test(x.t1));
    const tr = sp.tracker ? { alive: sp.tracker.alive.filter(a => sc.rx.test(a.t)), out: sp.tracker.out.filter(a => sc.rx.test(a.t)) } : null;
    if (g.length || u.length || (tr && (tr.alive.length || tr.out.length))) out.push({ sp, g, u, tr });
  }
  return out;
}
function schoolPage(sc) {
  const data = schoolData(sc);
  const SPORTY = /football|basketball|volleyball|soccer|baseball|softball|track|cross country|band|playoff|area round|regional|state|game|season|tournament|score|wins?\b|beat|rout|title|champion|bowl|senior day|coach|season/i;
  const stories = ALL.filter(s => s.cat === "sports" && sc.srx.test(s.title) && SPORTY.test(s.title + " " + (s.dek || ""))).slice(0, 8);
  const crumbs = [["Home", "/"], ["Sports", "/sports/"], ["254 Scoreboard", "/scoreboard/"], [sc.name, sc.url]];
  const sections = data.map(({ sp, g, u, tr }) => {
    const st = (STATUS[sp.status] || STATUS.off);
    const po = tr && tr.alive.length ? `<p class="sc-po alive">🏆 Still alive: ${tr.alive.map(a => esc(a.n)).join(" · ")}</p>` : tr && tr.out.length ? `<p class="sc-po">Season over: ${tr.out.map(a => esc(a.n)).join(" · ")}</p>` : "";
    return `<section class="sb-sport ${st[1]}"><div class="sb-head"><h3>${esc(sp.n)}</h3><span class="sb-g">${esc(sp.g)}</span><span class="sb-badge">${st[0]}</span></div>${po}${u.length ? `<h5 class="sb-h">Upcoming</h5><div class="sb-grid">${u.map(sbGame).join("")}</div>` : ""}${g.length ? `<h5 class="sb-h">Latest scores</h5><div class="sb-grid">${g.map(sbGame).join("")}</div>` : ""}</section>`;
  }).join("");
  const live = SC.sports.filter(s => s.status !== "off").map(s => s.n).join(", ");
  const empty = `<p class="sb-when">No ${esc(sc.name)} results posted yet this season. Scores show up here as they're reported${live ? ` (in season now: ${esc(live)})` : ""}. Coach or parent? <a href="/contact/?topic=tip">Send us a score</a>.</p>`;
  return { noindex: !data.length && !stories.length, html: `<div class="page-hero"><div class="wrap">${crumbsHtml(crumbs)}<h1>${esc(sc.name)} <span>sports</span></h1><p>${esc(sc.city)}, Texas · ${sc.lv === "College" ? "College athletics" : "High school athletics"}. Scores, schedules and playoff status for boys and girls teams.</p></div></div>
<section class="block"><div class="wrap">${SPORTS_SPONSOR(sc.name, "Proud supporter of " + esc(sc.name) + " athletics: your business here")}${sections || empty}
${stories.length ? `<h2 class="list-head">${esc(sc.name)} <span>stories</span></h2><div class="rows">${stories.map(s => row(s, false, "side")).join("")}</div>` : ""}
<p class="src"><a href="/scoreboard/">← All 254 scores and the playoff tracker</a></p></div></section>`, crumbs };
}
const schoolIndex = () => `<section class="sc-index"><h2 class="list-head">Find your <span>school</span></h2><h5 class="sb-h">High schools</h5><div class="sc-grid">${SCHOOLS.filter(s => s.lv === "HS").map(s => `<a href="${s.url}">${esc(s.name.replace(/ High School$/, ""))}<span>${esc(s.city)}</span></a>`).join("")}</div><h5 class="sb-h">Colleges</h5><div class="sc-grid">${SCHOOLS.filter(s => s.lv === "College").map(s => `<a href="${s.url}">${esc(s.name)}<span>${esc(s.city)}</span></a>`).join("")}</div></section>`;
// ---------- Coming to the 254 tracker ----------
const csb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/coming.js"), "utf8"), csb); } catch (e) { dataErr("coming.js", e); }
const CM = csb.window.COMING || { updated: "", items: [] };
const CM_ORDER = ["Opening soon", "Under construction", "Permit filed", "Announced", "Proposed", "Now open", "Closing", "Closed"];
const CM_CLS = { "Opening soon": "cm-soon", "Under construction": "cm-build", "Permit filed": "cm-permit", "Announced": "cm-ann", "Proposed": "cm-prop", "Now open": "cm-open", "Closing": "cm-close", "Closed": "cm-close" };
const cmSlug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cmCard = x => `<article class="cm-card" data-id="${esc(x.id || "")}"${x.ll ? ` data-ll="${x.ll.join(",")}"${x.approx ? ' data-approx="1"' : ""}` : ""} data-url="${esc(x.url || "")}" data-n="${esc(x.n)}" data-st="${esc(x.status)}" data-city="${esc(x.city)}" data-type="${esc(x.type)}" data-q="${esc((x.n + " " + x.type + " " + x.city + " " + (x.where || "")).toLowerCase())}">
<div class="cm-top"><span class="cm-st ${CM_CLS[x.status] || ""}">${esc(x.status)}</span><span class="cm-type">${esc(x.type)}</span></div>
<h3><a href="${x.url}">${esc(x.n)}</a></h3><p class="cm-where">📍 ${esc(x.city)}${x.where && x.where !== x.city ? " · " + esc(x.where) : ""}</p>${x.eta ? `<p class="cm-eta">🗓 ${esc(x.eta)}</p>` : ""}<p class="cm-d">${esc(x.d)}</p>
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a>${x.story ? ` · <a href="${esc(x.story)}">Our story</a>` : ""}</p></article>`;
function comingFaq() {
  const by = {}; CM.items.filter(x => !/Closed|Closing/.test(x.status)).forEach(x => (by[x.city] = by[x.city] || []).push(x));
  const q = [];
  for (const c of ["Temple", "Killeen", "Waco", "Belton", "Harker Heights", "Copperas Cove"]) {
    const l = (by[c] || []).filter(x => x.status !== "Now open"); if (!l.length) continue;
    q.push([`What's coming to ${c}, Texas?`, `${l.slice(0, 6).map(x => `${x.n} (${x.type.toLowerCase()}, ${x.status.toLowerCase()}${x.eta && x.eta !== "TBA" ? ", " + x.eta : ""})`).join("; ")}. See the full, updated list on 254 Texas Insider's Coming to the 254 tracker.`]);
  }
  const food = CM.items.filter(x => x.type === "Restaurant" && !/Now open|Closed|Closing/.test(x.status));
  if (food.length) q.push(["What new restaurants are coming to Central Texas?", `${food.map(x => `${x.n} in ${x.city}${x.eta && x.eta !== "TBA" ? " (" + x.eta + ")" : ""}`).join("; ")}.`]);
  return q;
}
function comingPage() {
  const items = CM.items.slice().sort((a, b) => (CM_ORDER.indexOf(a.status) - CM_ORDER.indexOf(b.status)) || a.city.localeCompare(b.city));
  const upcoming = items.filter(x => !/Now open|Closing|Closed/.test(x.status)), opened = items.filter(x => x.status === "Now open"), closing = items.filter(x => /Closing|Closed/.test(x.status));
  const cities = [...new Set(CM.items.map(x => x.city))].sort(), types = [...new Set(CM.items.map(x => x.type))].sort();
  const faq = comingFaq();
  return { faq, html: `<div class="page-hero"><div class="wrap"><span class="kicker">Business</span><h1>Coming to <span>the 254</span></h1><p>Every announced opening, closing and big project in Temple, Belton, Killeen, Harker Heights, Copperas Cove, Waco and the rest of Central Texas, with status and expected dates. Updated daily.</p></div></div>
<section class="block"><div class="wrap">
<div class="cm-stats"><div><b>${upcoming.length}</b><span>on the way</span></div><div><b>${opened.length}</b><span>recently opened</span></div><div><b>${closing.length}</b><span>closing</span></div><div><b>${cities.length}</b><span>cities</span></div></div>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: Chick-fil-A, Waco, coffee..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All cities</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">Everything</button>${types.map(t => `<button class="chip" data-v="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>
<p class="sb-upd">Updated ${CM.updated ? sbDate(CM.updated) : ""}. "Permit filed" dates come from state construction filings and often change. Know something coming? <a href="/contact/?topic=tip">Send us a tip</a>.</p>
<div class="cm-map-wrap"><div id="cm-map" class="cm-map" role="region" aria-label="Map of projects"></div><p class="hs-note">Pins follow your search and filters. Hollow pins are approximate (city-level) locations. Map data © OpenStreetMap contributors.</p></div>
<h2 class="list-head">On the <span>way</span></h2><div class="cm-grid">${upcoming.map(cmCard).join("") || '<p class="sb-when">Nothing listed yet.</p>'}</div>
<h2 class="list-head">Recently <span>opened</span></h2><div class="cm-grid">${opened.map(cmCard).join("") || '<p class="sb-when">Nothing listed yet.</p>'}</div>
<h2 class="list-head">Closing <span>&amp; closed</span></h2><div class="cm-grid">${closing.map(cmCard).join("") || '<p class="sb-when">No closings reported right now. Heard about one? <a href="/contact/?topic=tip">Tell us</a>.</p>'}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches that search. Try another city or word.</p>
${faq.length ? faqHtml("Quick <span>answers</span>", faq) : ""}
${GROWTH_PARTNER("Bell County", false)}
</div></section>` };
}
// Growth partner (affiliate). Bell County coverage only: Bell County, Temple, Belton, Killeen, Harker Heights, Nolanville, Salado and small towns.
const GW_URL = "https://centraltexasgrowthwatch.com/254", GR_URL = "https://centraltexasgrowthreport.com/254";
const BELL_TOWNS = ["Temple", "Belton", "Killeen", "Harker Heights", "Nolanville", "Salado", "Little River-Academy", "Troy", "Holland", "Rogers", "Morgan's Point Resort", "Bartlett", "Bell County"];
const isBell = city => BELL_TOWNS.includes(city);
const GP_DATA = {
  Temple: { since: "Dec. 2023", stats: [["4,056", "single-family lots approved"], ["786", "townhomes approved"], ["451", "apartment units approved"]] },
  Killeen: { since: "Nov. 2023", stats: [["1,620", "single-family lots approved"], ["637", "townhomes approved"], ["174", "apartment units approved"]] },
  _: { since: "Nov. 2023", stats: [["1,278", "lots given final plat approval"], ["587", "plats recorded countywide"], ["13", "wastewater permits pending"]] }
};
// "This week" feed: refresh from the Tuesday report (Bell County, Temple, Killeen, Belton, Nolanville, small towns). [date, tag, text, place]
const GP_WEEK = { asOf: "Nov. 26, 2026",
  Temple: [["Nov. 25", "Filed", "Air permit for backup generators: Qlevr Data Centers - Temple", "Temple"], ["Nov. 25", "Filed", "Air permit for backup generators: \"Project Temple\"", "Temple"], ["Dec. 2", "Agenda", "Polmer LLC amended tax abatement, TIRZ No. 1 board", "Temple"], ["Dec. 3", "Agenda", "Special use permit, 2100 N. General Bruce Dr.", "Temple"]],
  Killeen: [["Nov.", "In process", "Heroes Legacy Subdivision, 97.1 acres in the ETJ", "Killeen"], ["Nov.", "In process", "Fleet Maintenance Addition, 15.1 industrial acres", "Killeen"], ["Nov.", "In process", "Davis ETJ release, 21393 Hwy 195", "Killeen"], ["Nov. 25", "Filed", "Data center air permit: Qlevr Data Centers - Temple", "Temple"]],
  _: [["Nov. 25", "Filed", "Air permit for backup generators: Qlevr Data Centers - Temple", "Temple"], ["Dec. 2", "Agenda", "Polmer LLC amended tax abatement", "Temple"], ["Dec. 1", "Agenda", "Rezoning 2414 Levy Crossing Rd. to planned development", "Nolanville"], ["Nov. 24", "Heard", "Belton EDC purchase of 217 Mays St.", "Belton"]]
};
const GP_MAP = `<svg class="gp-map" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#3b5a8a" stroke-width="1"><path d="M10 150 L120 20 L200 70 L290 40"/><path d="M40 190 L150 110 L290 160"/><path d="M90 10 L110 190" stroke-dasharray="4 4"/><rect x="150" y="60" width="38" height="26"/><rect x="196" y="96" width="30" height="40"/><rect x="60" y="100" width="44" height="22"/><rect x="230" y="60" width="26" height="18"/></g><g fill="#4fa3e0" fill-opacity=".45" stroke="#8cc8f0"><circle cx="170" cy="74" r="14"/><circle cx="210" cy="118" r="9"/><circle cx="82" cy="111" r="11"/><circle cx="243" cy="69" r="6"/><circle cx="130" cy="150" r="7"/></g></svg>`;
const gpFeed = (where, go) => { const w = GP_WEEK[where] || GP_WEEK._;
  return `<a class="gp-card" href="${go}" target="_blank" rel="sponsored noopener">${GP_MAP}<div class="gp-feed"><div class="gp-live"><i></i>This week in ${esc(GP_WEEK[where] ? where : "Bell County")}</div><ul>${w.map(x => `<li><span class="gp-tg gp-${x[1].toLowerCase().replace(/\s+/g, "-")}">${esc(x[1])}</span><b>${esc(x[2])}</b><small>${esc(x[3])} · ${esc(x[0])}</small></li>`).join("")}</ul><span class="gp-more">See the full report →</span></div></a>`; };
const GROWTH_PARTNER = (where, pro) => { const g = GP_DATA[where] || GP_DATA._, place = GP_DATA[where] ? where : "Bell County";
  const go = pro ? GR_URL : GW_URL, other = pro ? GW_URL : GR_URL, area = place === "Bell County" ? "across Bell County" : "in " + esc(place) + " and across Bell County";
  return `<div class="gp-box${pro ? " gp-pro" : ""}"><div class="gp-main"><div class="gp-kick"><span class="sp-tag">Partner</span> ${pro ? "Central Texas Growth Report Pro" : "Central Texas Growth Watch"}</div>
<b class="gp-hook">${pro ? `Find the next deal <em>before</em> it hits the agenda.` : `Know what's being built near you <em>before</em> the dirt moves.`}</b>
<p class="gp-sub">${pro ? `Every plat, rezoning, annexation and incentive deal ${area}: mapped, searchable and linked to the official agenda and minutes, with alerts, address reports and a Tuesday email.` : `Every plat, rezoning and subdivision ${area} on one map, in plain English, linked to the official agenda and minutes.`}</p>
<div class="gp-stats">${g.stats.map(x => `<div><strong>${x[0]}</strong><span>${x[1]}</span></div>`).join("")}</div>
<p class="gp-since">${esc(place)} since ${g.since}. Totals from the Pro tracker.</p>
<div class="gp-btns"><a class="btn gp-go" href="${go}" target="_blank" rel="sponsored noopener">${pro ? "Try Pro free for 24 hours" : "Start your 7-day free trial"}<small>${pro ? "No card needed" : "Then $9.99 a month"}</small></a><a class="gp-alt" href="${other}" target="_blank" rel="sponsored noopener">${pro ? "Just live here? Growth Watch →" : "Developer, agent or lender? See Pro →"}</a></div></div>
${gpFeed(where, go)}
<p class="gp-note">Central Texas Growth Watch and Growth Report are affiliate partners; ${NAME} may earn a commission. Partners never affect our news coverage. <a href="/development-tracker/">How it works</a></p></div>`; };
const GP_STRIP = `<a class="gp-strip" href="/development-tracker/"><span class="gp-live"><i></i>Live</span><b>What's being built in Bell County this week?</b><span>A data center air permit in Temple, a tax abatement, a Nolanville rezoning. See every project before the dirt moves. →</span></a>`;
const gpStory = s => isBell(s.city) && (["growth", "real-estate", "business"].includes(s.cat) || (s.also || []).includes("real-estate")) ? GROWTH_PARTNER(GP_DATA[s.city] ? s.city : "Bell County", s.cat !== "real-estate") : "";
const TOPCO_PROMO = `<a class="bld-promo" href="/top-companies/"><b>Top 254 Companies in the 254</b><span>The 254 most important businesses in Central Texas, by county and industry. →</span></a>`;
const COMING_PROMO = `<a class="bld-promo" href="/coming-to-the-254/"><b>Coming to the 254</b><span>Every new restaurant, store and project on the way in Temple, Killeen, Waco, Belton and beyond. →</span></a>`;
// ---------- Sip the 254 (wine) + authors ----------
const wsb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/wine.js"), "utf8"), wsb); } catch (e) { dataErr("wine.js", e); }
const WN = wsb.window.WINE || { places: [], market: { idx: [], context: [], src: [] }, texas: { stats: [], src: ["", ""] } };
const AUTHORS = { "jake-ruse": { name: "Jake Ruse", url: "/authors/jake-ruse/", ledgerTitle: "Founder of 254 Texas Insider; author of The 254 Ledger", ledgerBio: "Jake Ruse is the founder of 254 Texas Insider and the author of The 254 Ledger, a weekly letter on the Central Texas economy. He began his career in education and coaching, holds an MBA and has since worked across real estate, energy and commercial HVAC, giving him a ground-level view of how the region builds, invests and grows. Business and civic leaders can reach him at jake.ruse@254txinsider.com.", pageBio: "Jake Ruse is the founder of 254 Texas Insider and the author of The 254 Ledger, a weekly letter on the Central Texas economy published every Thursday. He began his career as an educator and coach, holds an MBA and has since worked across real estate, energy and commercial HVAC. Teaching has stayed at the center of his work, and in The 254 Ledger he explains a complicated regional economy in plain language. Each field gave him a different view of the same economy: education and coaching showed him how people and teams develop; real estate showed him how land and communities grow; energy showed him the scale of Texas industry; and commercial HVAC puts him inside the plants, hospitals and facilities that keep Central Texas running. Through The 254 Ledger he studies where capital is flowing across Central Texas, what is limiting growth, who can solve it and what comes next. Business, civic and economic development leaders with news or perspective on the region can reach him at jake.ruse@254txinsider.com.", title: "Founder of 254 Texas Insider; author of The 254 Ledger", bio: "Jake Ruse founded 254 Texas Insider in Temple and writes The 254 Ledger, a weekly letter on the Central Texas economy. A former educator and coach with an MBA, he has since worked across real estate, energy and commercial HVAC." } };
const authorOf = s => AUTHORS[s.author] || null;
const wineCard = x => { const c = Object.assign({}, x); if (x.geo) { c.ll = x.geo; c.approx = false; } else { const b = CITY_LL[x.city]; if (b) { let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c.ll = [+(b[0] + ((h % 100) - 50) / 5000).toFixed(5), +(b[1] + (((h >> 7) % 100) - 50) / 5000).toFixed(5)]; c.approx = true; } }
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + x.where.split(",")[0] + ", " + x.city + ", TX")}`;
  return `<article class="cm-card wn-card" data-id="${esc(x.id)}"${c.ll ? ` data-ll="${c.ll.join(",")}"${c.approx ? ' data-approx="1"' : ""}` : ""} data-url="${map}" data-n="${esc(x.n)}" data-st="${esc(x.type)}" data-city="${esc(x.city)}" data-type="${esc(x.type)}" data-q="${esc((x.n + " " + x.type + " " + x.city + " " + x.where + " " + (x.tips || []).join(" ")).toLowerCase())}">
<div class="cm-top"><span class="cm-st wn-${cmSlug(x.type)}">${esc(x.type)}</span><span class="cm-type">${esc(x.city)}</span></div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)}, ${esc(x.city)} · <a href="${map}" target="_blank" rel="noopener">Map ↗</a></p><p class="cm-d">${esc(x.d)}</p>${(x.tips || []).length ? `<p class="wn-tips">${x.tips.map(t => `<span>${esc(t)}</span>`).join("")}</p>` : ""}
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></article>`; };
const pct = v => `<b class="${v >= 0 ? "up" : "down"}">${v >= 0 ? "▲ +" : "▼ "}${v.toFixed(1)}%</b>`;
const authorBox = a => { const pp = typeof PBY !== "undefined" && PBY[a.url.split("/").filter(Boolean).pop()]; return `<div class="author-box">${pp && pp.img && !pp.symbolic ? `<figure class="ab-portrait"><img src="${pp.img.replace(".webp", "-icon.webp")}" width="96" height="96" alt="${esc("254 Portrait of " + a.name)}"><figcaption>254 Portrait, editorial illustration</figcaption></figure>` : `<div class="ab-mark" aria-hidden="true">${esc(a.name.split(" ").map(w => w[0]).join(""))}</div>`}<div><p class="ab-name"><a href="${a.url}">${esc(a.name)}</a></p><p class="ab-title">${esc(a.title)}</p><p>${esc(a.bio)}</p></div></div>`; };
function winePage() {
  const a = AUTHORS["jake-ruse"], P = WN.places, cities = [...new Set(P.map(x => x.city))].sort(), types = [...new Set(P.map(x => x.type))].sort();
  const cols = ALL.filter(s => s.author === "jake-ruse");
  const m = WN.market;
  return `<div class="page-hero wn-hero"><div class="wrap"><span class="kicker">Things to Do</span><h1>Sip <span>the 254</span></h1><p>Wineries, tasting rooms, meaderies, wine bars and restaurants with killer wine lists across Central Texas, plus the business of wine, with <a href="${a.url}">Jake Ruse</a>.</p></div></div>
<section class="block"><div class="wrap">
${authorBox(a)}
<h2 class="list-head">From <span>Jake</span></h2>${cols.length ? `<div class="rows">${cols.map(s => row(s, false, "side")).join("")}</div>` : `<p class="sb-when">Jake's first Sip the 254 column is coming soon. <a href="/#newsletter">Subscribe</a> so you don't miss it.</p>`}
<h2 class="list-head">Where to <span>sip</span></h2>
<div class="cm-stats"><div><b>${P.filter(x => /Winery|Meadery/.test(x.type)).length}</b><span>wineries</span></div><div><b>${P.filter(x => x.type === "Tasting room").length}</b><span>tasting rooms</span></div><div><b>${P.filter(x => x.type === "Wine bar").length}</b><span>wine bars</span></div><div><b>${P.filter(x => x.type === "Restaurant").length}</b><span>killer wine lists</span></div></div>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: Salado, mead, tapas, live music..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">Everything</button>${types.map(t => `<button class="chip" data-v="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>
<div class="cm-map-wrap"><div id="cm-map" class="cm-map" role="region" aria-label="Map of wineries and wine bars"></div><p class="hs-note">Tap a pin for directions. Hollow pins are approximate locations. Map data © OpenStreetMap contributors.</p></div>
<div class="cm-grid">${P.map(wineCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches that search. Try another town or word.</p>
<p class="hs-note">Hours change often, and some wineries open only on certain weekends, so check before you go. No one paid to be listed. Please drink responsibly and plan a sober ride. Know a spot we missed? <a href="/contact/?topic=tip">Tell us</a>.</p>
<h2 class="list-head" id="wine-market">Wine as an <span>investment</span></h2>
<p>${esc(m.note)} Latest figures: <b>${esc(m.asOf)}</b>.</p>
<div class="wn-idx">${m.idx.map(i => `<div class="wn-i"><h3>${esc(i.n)}</h3><p class="hs-note">${esc(i.what)}</p><div class="wn-row"><span>Month</span>${pct(i.m)}</div><div class="wn-row"><span>Year to date</span>${pct(i.ytd)}</div><div class="wn-row"><span>12 months</span>${pct(i.y)}</div></div>`).join("")}</div>
<ul class="wn-ctx">${m.context.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
<div class="explainer"><h3>Before you put money in wine</h3><ul><li><b>It's not like stocks.</b> Wine can take weeks or months to sell, and there's no guarantee of a buyer at the price you want.</li><li><b>Costs add up.</b> Professional storage, insurance and selling fees all come out of any gain.</li><li><b>Provenance is everything.</b> Bottles need a clean history and proper storage to hold their value. Fakes exist.</li><li><b>Watch for pitches.</b> Be wary of cold calls or "guaranteed returns" on wine or any collectible. Check who you're dealing with before you send money.</li></ul><p class="hs-note">This is market information, not investment advice. Talk to a licensed financial professional before investing.</p></div>
<p class="src">Sources: ${m.src.map(s => `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(" · ")}</p>
<h2 class="list-head">Texas wine by the <span>numbers</span></h2>
<div class="cm-stats">${WN.texas.stats.map(s => `<div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join("")}</div>
<p class="src">Source: <a href="${esc(WN.texas.src[1])}" target="_blank" rel="noopener">${esc(WN.texas.src[0])}</a></p>
${guideExtras("sip-the-254")}
${SPORTS_SPONSOR("Central Texas", "Sip the 254 presented by: your winery or restaurant here").replace("sports. One sponsor", "wine coverage. One sponsor").replace("/sports/#sports-sponsor", "/advertise/")}
</div></section>`;
}
function authorPage(id) {
  const a = pageAuthor(AUTHORS[id]), cols = ALL.filter(s => s.author === id);
  return `<div class="page-hero"><div class="wrap"><span class="kicker">Author</span><h1>${esc(a.name)}</h1><p>${esc(a.title)}</p></div></div>
<section class="block"><div class="wrap">${authorBox(a)}<h2 class="list-head">Columns by <span>${esc(a.name.split(" ")[0])}</span></h2>${cols.length ? `<div class="rows">${cols.map(s => row(s, false, "side")).join("")}</div>` : '<p class="sb-when">First column coming soon.</p>'}<p class="src"><a href="/letters/">The 254 Ledger →</a></p></div></section>`;
}
const SIP_PROMO = `<a class="bld-promo" href="/sip-the-254/"><b>Sip the 254 with Jake Ruse</b><span>Wineries, tasting rooms, mead and wine bars across Central Texas, plus how fine wine is trading. →</span></a>`;
// ---------- Golf in the 254 ----------
const gsb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/golf.js"), "utf8"), gsb); } catch (e) { dataErr("golf.js", e); }
const GF = gsb.window.GOLF || { places: [], events: [] };
const GOLF_FEATS = [["nine", "9-hole or par-3"], ["range", "Driving range"], ["lessons", "Lessons"], ["beginner", "Beginner-friendly"], ["walk", "Walking allowed"], ["lights", "Night golf"], ["military", "Military-friendly"], ["junior", "Junior programs"]];
const GOLF_TRACKS = [["basics", "Golf Basics", "Mondays: plain-English help for new players. Which club to hit, how scoring works, which tees to play, scramble etiquette."], ["advanced", "Lower Your Score", "Wednesdays: course management, wedge distance control, shot shaping, practice plans, and playing Central Texas wind, heat and Bermuda greens."], ["weekend", "Where to Play This Weekend", "Fridays: a 254 course worth your Saturday, plus tournaments and specials coming up."]];
const golfCard = x => { const c = Object.assign({}, x); if (x.geo) { c.ll = x.geo; c.approx = false; } else { const b = CITY_LL[x.city]; if (b) { let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c.ll = [+(b[0] + ((h % 100) - 50) / 5000).toFixed(5), +(b[1] + (((h >> 7) % 100) - 50) / 5000).toFixed(5)]; c.approx = true; } }
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + x.where.split(",")[0] + ", " + x.city + ", TX")}`;
  const fl = GOLF_FEATS.filter(f => (x.feats || []).includes(f[0])).map(f => f[1]);
  return `<article class="cm-card gf-card" id="${esc(x.id)}" data-id="${esc(x.id)}"${c.ll ? ` data-ll="${c.ll.join(",")}"${c.approx ? ' data-approx="1"' : ""}` : ""} data-url="${map}" data-n="${esc(x.n)}" data-st="${esc(x.type)}" data-city="${esc(x.city)}" data-type="${esc(x.type)}" data-feat="${esc((x.feats || []).join(" "))}" data-q="${esc((x.n + " " + x.type + " " + x.city + " " + x.where + " " + x.holes + " " + (x.tips || []).join(" ") + " " + fl.join(" ")).toLowerCase())}">
<div class="cm-top"><span class="cm-st gf-${cmSlug(x.type)}">${esc(x.type)}</span><span class="cm-type">${esc(x.city)}</span></div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)}, ${esc(x.city)} · <a href="${map}" target="_blank" rel="noopener">Map ↗</a></p><p class="gf-holes">⛳ ${esc(x.holes)}</p><p class="cm-d">${esc(x.d)}</p>${(x.tips || []).length ? `<p class="wn-tips">${x.tips.map(t => `<span>${esc(t)}</span>`).join("")}</p>` : ""}
${fl.length ? `<p class="gf-feats">${fl.map(f => `<span>✓ ${esc(f)}</span>`).join("")}</p>` : ""}
<p class="gf-act">${x.book ? `<a class="btn" href="${esc(x.book)}" target="_blank" rel="noopener">Tee times ↗</a>` : ""}${x.phone ? `<a href="tel:${esc(x.phone.replace(/\D/g, ""))}">📞 ${esc(x.phone)}</a>` : ""}</p>
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></article>`; };
const GOLF_SPONSOR = `<div class="sp-spot gf-spon"><span class="sp-tag">Sponsor spot</span><div><b>Golf in the 254, presented by: your course here</b><span>Put your course at the top of the 254's golf guide, tips and tournament calendar. One sponsor at a time, always labeled.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="Golf in the 254 presenting sponsor">Claim this spot</a></div>`;
function golfPage() {
  const P = GF.places, cities = [...new Set(P.map(x => x.city))].sort(), types = ["Municipal", "Daily fee", "Semi-private", "Private", "Military", "Indoor golf"].filter(t => P.some(x => x.type === t));
  const posts = ALL.filter(s => s.golf), news = posts.filter(s => s.golf === "news");
  const wx = WX_CITIES.filter(c => P.some(x => x.city === c[0]) || c[0] === "Killeen");
  return `<div class="page-hero gf-hero"><div class="wrap"><span class="kicker">Sports · Things to Do</span><h1>Golf in <span>the 254</span></h1><p>Every course from Temple to Waco to Lampasas, a golf-weather check, the tournament calendar, and tips for brand-new players and single-digit handicaps alike.</p></div></div>
<section class="block"><div class="wrap">
${GOLF_SPONSOR}
<h2 class="list-head" id="golf-weather">Good golf <span>day?</span></h2>
<div class="gw" id="golf-wx"><div class="tdo-chips" id="gw-city">${wx.map((c, i) => `<button class="chip${i === 0 ? " on" : ""}" data-city="${esc(c[0])}" data-lat="${c[1]}" data-lon="${c[2]}">${esc(c[0])}</button>`).join("")}</div><div class="gw-out" id="gw-out"><p class="sb-when">Loading the National Weather Service forecast…</p></div>
<p class="hs-note">Our rating uses the NWS daytime forecast. <b>Great:</b> 60–90°, wind under 12 mph, rain chance under 20%. <b>Stay home:</b> rain chance 60% or more. Wind of 20 mph or more, heat of 100° or more, or cold under 45° makes it <b>Tough</b>. Anything in between is <b>Good</b>. Always check the sky for lightning.</p></div>
<h2 class="list-head">Tips <span>&amp; columns</span></h2>
<div class="gf-tracks">${GOLF_TRACKS.map(t => { const l = posts.filter(s => s.golf === t[0]); return `<div class="gf-track"><h3>${esc(t[1])}</h3><p class="hs-note">${esc(t[2])}</p>${l.length ? `<div class="rows">${l.slice(0, 4).map(s => row(s, true, "side")).join("")}</div>` : '<p class="sb-when">First one posts this week.</p>'}</div>`; }).join("")}</div>
<h2 class="list-head" id="courses">Where to <span>play</span></h2>
<div class="cm-stats"><div><b>${P.filter(x => x.type !== "Indoor golf").length}</b><span>courses</span></div><div><b>${P.filter(x => ["Municipal", "Daily fee", "Military", "Semi-private"].includes(x.type)).length}</b><span>open to the public</span></div><div><b>${P.filter(x => (x.feats || []).includes("nine")).length}</b><span>with 9-hole or par-3 options</span></div><div><b>${P.filter(x => x.type === "Indoor golf").length}</b><span>indoor golf spots</span></div></div>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: Waco, par 3, range, lessons..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">All types</button>${types.map(t => `<button class="chip" data-v="${esc(t)}">${esc(t)}</button>`).join("")}</div><div class="tdo-chips" id="cm-feat"><button class="chip on" data-v="all">Any features</button>${GOLF_FEATS.map(f => `<button class="chip" data-v="${f[0]}">${esc(f[1])}</button>`).join("")}</div></div>
<div class="cm-map-wrap"><div id="cm-map" class="cm-map" role="region" aria-label="Map of golf courses"></div><p class="hs-note">Tap a pin for directions. Hollow pins are approximate locations. Map data © OpenStreetMap contributors.</p></div>
<div class="cm-grid">${P.map(golfCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another town or feature.</p>
<p class="hs-note">Rates, hours and dress codes change, so call or check the course's site before you go. No course paid to be listed, and we don't rank or star-rate courses. Run a course or range we missed? <a href="/contact/?topic=tip">Tell us</a>.</p>
<h2 class="list-head" id="tournaments">Tournament <span>calendar</span></h2>
<p>Charity scrambles and chamber tournaments are where the 254 does business. These run every year. 2027 dates go up as soon as organizers post them.</p>
<div class="gf-events">${GF.events.map(e => `<div class="gf-ev"><span class="gf-when">${esc(e.when)}</span><h3>${esc(e.n)}</h3><p class="cm-where">⛳ ${esc(e.host)}, ${esc(e.city)}</p><p>${esc(e.d)}</p><p class="hs-note">Most recent: ${esc(e.last)} · <a href="${esc(e.src[1])}" target="_blank" rel="noopener">${esc(e.src[0])}</a></p></div>`).join("")}</div>
<p class="hs-note">Hosting a tournament in the 254? <a href="/contact/?topic=tip">Send us the date, course, cause and sign-up link</a> and we'll list it free.</p>
<h2 class="list-head" id="golf-news">Course <span>news</span></h2>
${news.length ? `<div class="rows">${news.slice(0, 8).map(s => row(s, false, "side")).join("")}</div>` : `<p class="sb-when">Course openings, renovations, clinics, junior camps and city golf decisions show up here.</p>`}
<p class="hs-note">Course managers and pros: email your events, clinics, camps and course updates through our <a href="/contact/?topic=tip">news tip form</a>. We cover news, not sales. For promotions, see <a href="/advertise/">advertising</a>.</p>
${guideExtras("golf")}
${GOLF_SPONSOR}
</div></section>`;
}
const GOLF_PROMO = `<a class="bld-promo" href="/golf/"><b>Golf in the 254</b><span>Every course from Temple to Waco, a golf-weather check, tournaments and tips for every level. →</span></a>`;
// ---------- Trails & Hiking ----------
const tsb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/trails.js"), "utf8"), tsb); } catch (e) { dataErr("trails.js", e); }
const TR = tsb.window.TRAILS || { trails: [], picks: [] };
const TR_FEATS = [["paved", "Paved"], ["natural", "Dirt trail"], ["water", "Water views"], ["shade", "Shady"], ["dogs", "Dog-friendly"], ["kids", "Good for kids"], ["restrooms", "Restrooms"], ["bikes", "Shared with bikes"], ["fee", "Entry fee"], ["seasonal", "Seasonal closure"]];
const TR_MONTH = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Chicago" })).getMonth() + 1;
const trStatus = x => (x.closed || []).includes(TR_MONTH) ? ["tr-closed", "Closed for the season"] : x.status ? ["tr-check", "Check before you go"] : ["tr-open", "No closures reported"];
const afterHike = x => (WN.places || []).filter(w => w.city === x.city).slice(0, 2);
const trailCard = x => { const c = {}; const b = CITY_LL[x.city]; if (b) { let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c.ll = [+(b[0] + ((h % 100) - 50) / 5000).toFixed(5), +(b[1] + (((h >> 7) % 100) - 50) / 5000).toFixed(5)]; }
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + x.city + ", TX")}`;
  const fl = TR_FEATS.filter(f => (x.feats || []).includes(f[0])).map(f => f[1]);
  return `<article class="cm-card tr-card" id="${esc(x.id)}" data-id="${esc(x.id)}"${c.ll ? ` data-ll="${c.ll.join(",")}" data-approx="1"` : ""} data-url="${map}" data-n="${esc(x.n)}" data-st="${esc(x.diff)}" data-city="${esc(x.city)}" data-type="${esc(x.diff)}" data-feat="${esc((x.feats || []).join(" "))}" data-q="${esc((x.n + " " + x.city + " " + x.where + " " + x.diff + " " + x.surface + " " + (x.water || "") + " " + fl.join(" ")).toLowerCase())}">
<div class="cm-top"><span class="cm-st tr-${cmSlug(x.diff)}">${esc(x.diff)}</span><span class="cm-type">${esc(x.city)}</span><span class="tr-badge ${trStatus(x)[0]}">${trStatus(x)[1]}</span></div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)} · <a href="${map}" target="_blank" rel="noopener">Map ↗</a></p>
<div class="tr-score"><div><span>Length</span><b>${esc(x.len)}</b></div><div><span>Surface</span><b>${esc(x.surface)}</b></div><div><span>Shade</span><b>${esc(x.shade)}</b></div><div><span>Water</span><b>${esc(x.water || "None")}</b></div></div>
<p class="cm-d">${esc(x.d)}</p>${x.status ? `<p class="tr-status">⚠️ ${esc(x.status)}</p>` : ""}
<ul class="tr-info">${x.hours ? `<li>🕒 <b>Hours:</b> ${esc(x.hours)}</li>` : ""}${x.fee ? `<li>💵 <b>Fee:</b> ${x.fee[1] ? `<a href="${esc(x.fee[1])}" target="_blank" rel="noopener">${esc(x.fee[0])}</a>` : esc(x.fee[0])}</li>` : ""}${x.book ? `<li>🎟️ <a href="${esc(x.book[1])}" target="_blank" rel="noopener">${esc(x.book[0])} ↗</a></li>` : ""}${x.swim ? `<li>🌊 <b>Water:</b> ${esc(x.swim)}</li>` : ""}${x.camp ? `<li>⛺ <a href="${esc(x.camp[1])}" target="_blank" rel="noopener">${esc(x.camp[0])} ↗</a></li>` : ""}${afterHike(x).length ? `<li>🍷 <b>After the hike:</b> ${afterHike(x).map(w => `<a href="/sip-the-254/#${cmSlug(x.city)}">${esc(w.n)}</a>`).join(", ")}</li>` : ""}</ul>
${fl.length ? `<p class="gf-feats">${fl.map(f => `<span>✓ ${esc(f)}</span>`).join("")}</p>` : ""}
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></article>`; };
const TR_TRACKS = [["basics", "Hiking 101", "For brand-new hikers: picking your first trail, pacing, reading trail markers, hiking with kids and dogs, trail etiquette."], ["advanced", "Hit Harder Trails", "Climbs and descents on rocky limestone, footing on loose rock, trekking poles, longer distances, navigation, trail running."], ["gear", "Pack & Weather", "What to bring, how much water for Texas heat, layering for cold snaps, reading the forecast, lightning and flash-flood safety."]];
const TR_SPONSOR = `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>Trails &amp; Hiking presented by: your business here</b><span>Put your outdoor shop, gym, clinic or brewery in front of everyone planning a hike in the 254. One sponsor at a time, always labeled.</span></div><a class="btn" href="/advertise/#advertise-form">Claim this spot</a></div>`;
function trailsPage() {
  const T = TR.trails, cities = [...new Set(T.map(x => x.city))].sort(), diffs = ["Easy", "Moderate", "Hard"].filter(d => T.some(x => x.diff === d)), byId = Object.fromEntries(T.map(x => [x.id, x]));
  const wx = WX_CITIES.filter(c => T.some(x => x.city === c[0]));
  return `<div class="page-hero tr-hero"><div class="wrap"><span class="kicker">Things to Do · Active 254</span><h1>Trails &amp; <span>Hiking</span></h1><p>The best trails in the 254, from Cameron Park and Chalk Ridge Falls to Miller Springs and Mother Neff, with a scorecard for each, our "Best for…" picks, a map and a heat check before you go.</p><div class="tr-find"><span>Find a trail near you:</span><div class="tdo-chips">${cities.map(c => `<a class="chip" href="#trails" data-pick="${esc(c)}">${esc(c)}</a>`).join("")}<a class="chip" href="#trails" data-pick="all">All towns</a></div></div></div></div>
<section class="block"><div class="wrap">
${TR_SPONSOR}
<h2 class="list-head">Best <span>for…</span></h2>
<div class="tr-picks">${TR.picks.map(p => { const t = byId[p[1]]; return t ? `<a class="tr-pick" href="#${esc(t.id)}"><span class="gf-when">${esc(p[0])}</span><b>${esc(t.n)}</b><small>${esc(t.city)} · ${esc(t.diff)}</small><p>${esc(p[2])}</p></a>` : ""; }).join("")}</div>
<p class="hs-note">How we pick: scorecards come from official park and city sources, not star ratings. Each "Best for…" pick says why it won. Hiked one and think we got it wrong? <a href="/contact/?topic=tip">Tell us</a>.</p>
<h2 class="list-head" id="trails">All <span>trails</span></h2>
<div class="cm-stats"><div><b>${T.length}</b><span>trails and parks</span></div><div><b>${T.filter(x => x.diff === "Easy").length}</b><span>easy</span></div><div><b>${T.filter(x => (x.feats || []).includes("dogs")).length}</b><span>dog-friendly</span></div><div><b>${T.filter(x => (x.feats || []).includes("water")).length}</b><span>with water views</span></div></div>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: waterfall, paved, Waco, river..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">Any difficulty</button>${diffs.map(d => `<button class="chip" data-v="${d}">${d}</button>`).join("")}</div><div class="tdo-chips" id="cm-feat"><button class="chip on" data-v="all">Any features</button>${TR_FEATS.map(f => `<button class="chip" data-v="${f[0]}">${esc(f[1])}</button>`).join("")}</div></div>
<div class="cm-map-wrap"><div id="cm-map" class="cm-map" role="region" aria-label="Map of trails"></div><p class="hs-note">Pins are approximate, placed near each town. Tap the card's Map link for exact directions. Map data © OpenStreetMap contributors.</p></div>
<div class="cm-grid">${T.map(trailCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another town or feature.</p>
<h2 class="list-head" id="hike-weather">Good day for <span>a hike?</span></h2>
<div class="gw"><div class="tdo-chips" id="gw-city">${wx.map((c, i) => `<button class="chip${i === 0 ? " on" : ""}" data-city="${esc(c[0])}" data-lat="${c[1]}" data-lon="${c[2]}">${esc(c[0])}</button>`).join("")}</div><div class="gw-out" id="gw-out"><p class="sb-when">Loading the National Weather Service forecast…</p></div>
<p class="hs-note">Ratings use the NWS daytime forecast. <b>Great:</b> 60–90°, light wind, little rain. <b>Tough:</b> 100° or hotter, under 45°, very windy or a real rain chance. <b>Stay home:</b> rain chance 60% or more. In Texas heat, start early, carry more water than you think you need, and turn back if you feel dizzy. Never cross a flooded low-water crossing.</p></div>
<h2 class="list-head" id="trail-tips">Trail <span>tips</span></h2>
<div class="gf-tracks">${TR_TRACKS.map(t => { const l = ALL.filter(s => s.trail === t[0]); return `<div class="gf-track"><h3>${esc(t[1])}</h3><p class="hs-note">${esc(t[2])}</p>${l.length ? `<div class="rows">${l.slice(0, 4).map(s => row(s, true, "side")).join("")}</div>` : '<p class="sb-when">First one posts this week.</p>'}</div>`; }).join("")}</div>
<h2 class="list-head" id="trail-events">Hikes &amp; <span>events</span></h2>
<div class="gf-events">${TR.events.map(e => `<div class="gf-ev"><span class="gf-when">${esc(e.when)}</span><h3>${esc(e.n)}</h3><p class="cm-where">📍 ${esc(e.where)}</p><p>${esc(e.d)}</p><p class="hs-note"><a href="${esc(e.src[1])}" target="_blank" rel="noopener">${esc(e.src[0])}</a></p></div>`).join("")}</div>
<p class="hs-note">Leading a group hike, trail run or cleanup in the 254? <a href="/contact/?topic=tip">Send it to us</a> and we'll list it free.</p>
<h2 class="list-head" id="passes">Passes <span>&amp; fees</span></h2>
<p>Three agencies run the parks around here, and each has its own passes. Here's which one covers what.</p>
<div class="tr-passes">
<div class="gf-ev"><span class="gf-when">Texas state parks</span><h3>Mother Neff and every state park</h3><p>Mother Neff charges $2 a day per person 13 and older. A day pass, bought up to 30 days ahead, guarantees entry on busy days. The <b>Texas State Parks Pass</b> covers entry for you and your guests at all 88 state parks for a year. It went from $70 to $95 in September 2024, so check the current price at checkout.</p><p class="hs-note"><a href="https://tpwd.texas.gov/state-parks/park-information/passes/park-passes" target="_blank" rel="noopener">Texas Parks and Wildlife passes</a> · <a href="https://tpwd.texas.gov/state-parks/park-reservation-information/day-pass-faqs" target="_blank" rel="noopener">Day pass FAQs</a></p></div>
<div class="gf-ev"><span class="gf-when">Army Corps lake parks</span><h3>Belton Lake &amp; Stillhouse Hollow</h3><p>Dana Peak, Cedar Ridge, Temple's Lake Park and other Corps parks charge a day-use fee, often paid at a machine or by QR code with the Recreation.gov app. Belton Lake raised fees in April 2025. The <b>Corps Annual Day Use Pass</b> is $40 and covers one vehicle at Corps-run parks for a year. Some Corps land has archery deer hunts by permit in the fall, so obey posted signs.</p><p class="hs-note"><a href="https://www.swf-wc.usace.army.mil/belton/Recreation/Passes.shtml" target="_blank" rel="noopener">Belton Lake passes</a> · <a href="https://www.recreation.gov/" target="_blank" rel="noopener">Recreation.gov</a></p></div>
<div class="gf-ev"><span class="gf-when">Federal passes</span><h3>America the Beautiful</h3><p>Accepted for day use at Corps-run parks. The <b>Annual Pass</b> is $80. The <b>Military Pass</b> is free for current service members, dependents, veterans and Gold Star families. The <b>Senior Pass</b> is $20 a year or $80 for life at 62 and up. <b>Every Kid Outdoors</b> is free for 4th graders and their families.</p><p class="hs-note"><a href="https://www.nps.gov/planyourvisit/passes.htm" target="_blank" rel="noopener">America the Beautiful passes</a> · <a href="https://store.usgs.gov/pass" target="_blank" rel="noopener">USGS pass store</a></p></div>
<div class="gf-ev"><span class="gf-when">Which pass do I need?</span><h3>Quick answer</h3><p><b>Military or veteran:</b> get the free Military Pass for Corps parks. <b>Mostly state parks:</b> the Texas State Parks Pass. <b>Mostly lake parks:</b> the $40 Corps pass. <b>62 or older:</b> the Senior Pass. <b>City trails</b> like Pepper Creek and Cameron Park generally don't need a pass.</p><p class="hs-note">We link only to official sites. No affiliate links.</p></div>
</div>
<div class="explainer"><h3>Before you hit the trail</h3><ul><li><b>Check if it's open.</b> Army Corps parks close seasonally, and floods close trails at Cameron Park, Miller Springs, Mother Neff and the Lake Waco Wetlands.</li><li><b>Heat is the real danger here.</b> Go early, carry water, and watch kids and dogs closely on hot days.</li><li><b>Watch where you step.</b> Snakes are common on Central Texas trails, and limestone near water is slick.</li><li><b>Leave no trace.</b> Pack out what you pack in, and keep dogs leashed where posted.</li><li><b>Water safety.</b> Rivers here rise fast after rain upstream, and there are no lifeguards at trail swimming spots. Never drive or walk through water over a low-water crossing.</li><li><b>Emergencies.</b> Call 911. Heat illness is an emergency: if someone gets confused, stops making sense or passes out, call right away and get them into shade. Tell dispatch the park name and the nearest trailhead.</li></ul></div>
<p class="hs-note">Run a park or trail we missed, or spot a closure? <a href="/contact/?topic=tip">Send it to us</a>.</p>
${guideExtras("trails")}
${TR_SPONSOR}
<script>document.querySelectorAll(".tr-find [data-pick]").forEach(a=>a.addEventListener("click",function(){var b=document.querySelector('#cm-city [data-v="'+this.dataset.pick+'"]');if(b)b.click();}));</script>
</div></section>`;
}
const TRAILS_PROMO = `<a class="bld-promo" href="/trails/"><b>Trails &amp; Hiking in the 254</b><span>Waterfalls, river trails, paved family walks and the "Best for…" picks, with a heat check before you go. →</span></a>`;
// ---------- Youth Sports in the 254 ----------
const ysb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/sports.js"), "utf8"), ysb); } catch (e) { dataErr("sports.js", e); }
const YS = ysb.window.SPORTS || { places: [], leagues: [] };
const YS_SPORTS = [["baseball", "Baseball"], ["softball", "Softball"], ["tball", "Tee ball"], ["soccer", "Soccer"], ["football", "Football"], ["basketball", "Basketball"], ["volleyball", "Volleyball"], ["tennis", "Tennis"]];
const YS_AMEN = [["turf", "Turf fields"], ["lights", "Lights"], ["concessions", "Concessions"], ["restrooms", "Restrooms"], ["playground", "Playground"], ["cages", "Batting cages"], ["suite", "A/C suite"], ["inclusive", "Inclusive / accessible"]];
const ysCard = x => { const c = {}; const b = CITY_LL[x.city]; if (b) { let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c.ll = [+(b[0] + ((h % 100) - 50) / 5000).toFixed(5), +(b[1] + (((h >> 7) % 100) - 50) / 5000).toFixed(5)]; }
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + x.where + ", TX")}`;
  const sp = YS_SPORTS.filter(f => x.sports.includes(f[0])).map(f => f[1]), am = YS_AMEN.filter(f => (x.amen || []).includes(f[0])).map(f => f[1]);
  return `<article class="cm-card ys-card${x.id === "parsons-sports-ranch" ? " ys-top" : ""}" id="${esc(x.id)}" data-id="${esc(x.id)}"${c.ll ? ` data-ll="${c.ll.join(",")}" data-approx="1"` : ""} data-url="${map}" data-n="${esc(x.n)}" data-st="${esc(x.kind)}" data-city="${esc(x.city)}" data-type="${esc(x.kind)}" data-feat="${esc(x.sports.join(" "))}" data-q="${esc((x.n + " " + x.kind + " " + x.city + " " + x.where + " " + x.fields + " " + sp.join(" ") + " " + am.join(" ")).toLowerCase())}">
<div class="cm-top"><span class="cm-st ys-${cmSlug(x.kind)}">${esc(x.kind)}</span><span class="cm-type">${esc(x.city)}</span></div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)} · <a href="${map}" target="_blank" rel="noopener">Map ↗</a></p><p class="gf-holes">🏟️ ${esc(x.fields)}</p>
<p class="ys-sports">${sp.map(s => `<span>${esc(s)}</span>`).join("")}</p>
<p class="cm-d">${esc(x.d)}</p>${x.rules ? `<p class="tr-status">📋 ${esc(x.rules)}</p>` : ""}
${am.length ? `<p class="gf-feats">${am.map(f => `<span>✓ ${esc(f)}</span>`).join("")}</p>` : ""}
<p class="gf-act">${x.link ? `<a class="btn" href="${esc(x.link[1])}" target="_blank" rel="noopener">${esc(x.link[0])} ↗</a>` : ""}${x.phone ? `<a href="tel:${esc(x.phone.replace(/\D/g, ""))}">📞 ${esc(x.phone)}</a>` : ""}</p>
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></article>`; };
const YS_SPONSOR = `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>Youth Sports in the 254 presented by: your business here</b><span>Put your complex, clinic, team store or restaurant in front of every sports family planning their weekend. One sponsor at a time, always labeled.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="Youth Sports in the 254 presenting sponsor">Claim this spot</a></div>`;
function youthSportsPage() {
  const P = YS.places, cities = [...new Set(P.map(x => x.city))].sort(), kinds = ["Tournament complex", "City complex", "Soccer complex"].filter(k => P.some(x => x.kind === k));
  const wx = WX_CITIES.concat([["Clifton", 31.7824, -97.5767], ["Bellmead", 31.5941, -97.1089]]).filter(c => P.some(x => x.city === c[0]));
  const ps = P.find(x => x.id === "parsons-sports-ranch");
  return `<div class="page-hero ys-hero"><div class="wrap"><span class="kicker">Sports · Families</span><h1>Youth Sports <span>in the 254</span></h1><p>Where to play and where to travel for softball, baseball, tee ball, soccer, football and basketball across Central Texas, with a weekend game-day forecast, league sign-ups and a parent's game-day checklist.</p><div class="tr-find"><span>Find fields near you:</span><div class="tdo-chips">${cities.map(c => `<a class="chip" href="#complexes" data-pick="${esc(c)}">${esc(c)}</a>`).join("")}<a class="chip" href="#complexes" data-pick="all">All towns</a></div></div></div></div>
<section class="block"><div class="wrap">
${YS_SPONSOR}
${ps ? `<div class="ys-spot"><span class="gf-when">Tournament destination</span><h2>${esc(ps.n)}</h2><p>${esc(ps.d)}</p><p class="hs-note">📍 ${esc(ps.where)} · ${esc(ps.fields)} · <a href="#${esc(ps.id)}">Admission and rules</a> · <a href="${esc(ps.link[1])}" target="_blank" rel="noopener">${esc(ps.link[0])} ↗</a></p></div>` : ""}
<h2 class="list-head" id="game-day-weather">Weekend <span>game-day forecast</span></h2>
<div class="gw"><div class="tdo-chips" id="gw-city">${wx.map((c, i) => `<button class="chip${i === 0 ? " on" : ""}" data-city="${esc(c[0])}" data-lat="${c[1]}" data-lon="${c[2]}">${esc(c[0])}</button>`).join("")}</div><div class="gw-out" id="gw-out" data-mode="weekend"><p class="sb-when">Loading the National Weather Service forecast…</p></div>
<p class="hs-note">Saturday and Sunday from the National Weather Service. <b>Great:</b> 60–90°, light wind, little rain. <b>Tough:</b> 95° or hotter, under 45°, wind 20 mph or more, or a 30% rain chance. <b>Rainout risk:</b> rain chance 60% or more. Official warnings for the area show in red at the top. Whether a game is canceled is the league's or tournament director's call, so check their page or app before you drive.</p>
<p class="tr-status">⚡ <b>Lightning rule:</b> when thunder roars, go indoors. Get players and fans into cars or buildings, not dugouts or under trees, and wait 30 minutes after the last thunder before play resumes.</p></div>
<h2 class="list-head" id="complexes">Sports <span>complexes</span></h2>
<div class="cm-stats"><div><b>${P.length}</b><span>complexes</span></div><div><b>${cities.length}</b><span>towns</span></div><div><b>${P.filter(x => x.sports.includes("softball")).length}</b><span>with softball</span></div><div><b>${P.filter(x => x.sports.includes("soccer")).length}</b><span>with soccer</span></div></div>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: turf, lights, Waco, tee ball..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">All types</button>${kinds.map(k => `<button class="chip" data-v="${esc(k)}">${esc(k)}</button>`).join("")}</div><div class="tdo-chips" id="cm-feat"><button class="chip on" data-v="all">Any sport</button>${YS_SPORTS.filter(f => P.some(x => x.sports.includes(f[0]))).map(f => `<button class="chip" data-v="${f[0]}">${esc(f[1])}</button>`).join("")}</div></div>
<div class="cm-map-wrap"><div id="cm-map" class="cm-map" role="region" aria-label="Map of sports complexes"></div><p class="hs-note">Pins are approximate, placed near each town. Tap a card's Map link for exact directions. Map data © OpenStreetMap contributors.</p></div>
<div class="cm-grid">${P.map(ysCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another town or sport.</p>
<p class="hs-note">Every complex is checked against the city's or the facility's own site, linked on each card. No complex paid to be listed. Rules and admission change, so check before tournament day. Run a complex or league we missed? <a href="/contact/?topic=tip">Tell us</a>.</p>
<h2 class="list-head" id="sign-ups">League <span>sign-ups</span></h2>
<p>Most city leagues fill up, and spring baseball, softball and tee ball sign-ups usually open in winter. Here's who runs youth sports in each town.</p>
<div class="gf-events">${YS.leagues.map(l => `<div class="gf-ev"><span class="gf-when">${esc(l.city)}</span><h3>${esc(l.n)}</h3><p>${esc(l.d)}</p><p class="hs-note"><a href="${esc(l.link[1])}" target="_blank" rel="noopener">${esc(l.link[0])} ↗</a></p></div>`).join("")}</div>
<p class="hs-note">Dates and fees come from each city's published schedule and can change. Run a youth football, select or church league? <a href="/contact/?topic=tip">Send us your sign-up link</a> and we'll list it free.</p>
<div class="explainer" id="game-day"><h3>Game-day checklist for parents</h3><ul><li><b>Check the rules first.</b> Many complexes ban coolers and outside food, and turf fields often ban metal cleats. Parsons Sports Ranch and Riverbend Ballpark both list these rules.</li><li><b>Hot days:</b> sunscreen, hats, a canopy or umbrella, and more water than you think. Fill up between games, and watch players for dizziness, cramps or confusion.</li><li><b>Cold mornings:</b> layers, blankets and a seat cushion for metal bleachers. Early games in winter often start in the 30s and 40s.</li><li><b>Rain in the forecast:</b> rain gear, towels and dry socks, and check the league or tournament app before leaving for a rainout.</li><li><b>Cash and charger:</b> some gates and concession stands are cash-first, and live-stream and score apps drain phones.</li><li><b>Emergencies:</b> call 911 and tell dispatch the complex name and field number.</li></ul></div>
${guideExtras("youth-sports")}
${YS_SPONSOR}
<script>document.querySelectorAll(".tr-find [data-pick]").forEach(a=>a.addEventListener("click",function(){var b=document.querySelector('#cm-city [data-v="'+this.dataset.pick+'"]');if(b)b.click();}));</script>
</div></section>`;
}
const YS_PROMO = `<a class="bld-promo" href="/youth-sports/"><b>Youth Sports in the 254</b><span>Sports complexes, league sign-ups and a weekend game-day forecast for softball, baseball, soccer and more. →</span></a>`;
// ---------- Parks & Splash Pads ----------
const pkb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/parks.js"), "utf8"), pkb); } catch (e) { dataErr("parks.js", e); }
const PK = pkb.window.PARKS || { parks: [], picks: [] };
const PK_FEATS = [["splash", "Splash pad"], ["covered", "Covered"], ["toddler", "Toddler area"], ["access", "Accessible playground"], ["restrooms", "Restrooms"], ["rentals", "Pavilion rentals"], ["trail", "Walking trail"]];
const pkF = x => (x.feats || []).concat(x.splash ? ["splash"] : [], x.covered ? ["covered"] : [], x.toddler ? ["toddler"] : [], x.access ? ["access"] : []);
const pkStatus = x => !x.splash ? ["tr-open", "Playground open daily"] : (x.closed || []).includes(TR_MONTH) ? ["tr-closed", "Splash pad closed for the season"] : ["tr-check", "Splash pad season: check hours"];
const pkCard = x => { const c = {}; const b = CITY_LL[x.city]; if (b) { let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c.ll = [+(b[0] + ((h % 100) - 50) / 5000).toFixed(5), +(b[1] + (((h >> 7) % 100) - 50) / 5000).toFixed(5)]; }
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + x.where + ", TX")}`, st = pkStatus(x), kind = x.splash ? "Splash pad" : "Playground";
  const yn = (v, label, note) => `<div><span>${label}</span><b>${v ? "✅ Yes" : "Not confirmed"}</b>${note ? `<small>${esc(note)}</small>` : ""}</div>`;
  return `<article class="cm-card tr-card pk-card" id="${esc(x.id)}" data-id="${esc(x.id)}"${c.ll ? ` data-ll="${c.ll.join(",")}" data-approx="1"` : ""} data-url="${map}" data-n="${esc(x.n)}" data-st="${kind}" data-city="${esc(x.city)}" data-type="${kind}" data-feat="${esc(pkF(x).join(" "))}" data-q="${esc((x.n + " " + x.city + " " + x.where + " " + kind + " " + x.d).toLowerCase())}">
<div class="cm-top"><span class="cm-st pk-${x.splash ? "splash" : "play"}">${kind}</span><span class="cm-type">${esc(x.city)}</span><span class="tr-badge ${st[0]}">${st[1]}</span></div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)} · <a href="${map}" target="_blank" rel="noopener">Map ↗</a></p>
<div class="tr-score pk-score">${yn(x.covered, "Covered", x.coveredNote)}${yn(x.toddler, "Toddler area", x.toddlerNote)}${yn(x.access, "Accessible", x.accessNote)}<div><span>Cost</span><b>${(x.feats || []).includes("free") ? "Free" : "Check"}</b></div></div>
<p class="cm-d">${esc(x.d)}</p>
${x.splash ? `<ul class="tr-info"><li>💦 <b>Splash pad season:</b> ${esc(x.season)}</li><li>🕒 <b>Hours:</b> ${esc(x.hours)}</li></ul>` : ""}
${(x.feats || []).filter(f => f !== "free").length ? `<p class="gf-feats">${PK_FEATS.filter(f => (x.feats || []).includes(f[0])).map(f => `<span>✓ ${esc(f[1])}</span>`).join("")}</p>` : ""}
<p class="gf-act">${x.rent ? `<a class="btn" href="${esc(x.rent[1])}" target="_blank" rel="noopener">${esc(x.rent[0])} ↗</a>` : ""}<a href="/contact/?topic=tip">Know this park? Tell us if it's covered or has a toddler area</a></p>
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></article>`; };
const PK_SPONSOR = `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>Parks &amp; Splash Pads presented by: your business here</b><span>Put your pediatric clinic, dentist, daycare or sweet shop in front of every 254 parent planning a park day. One sponsor at a time, always labeled.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="Parks &amp; Splash Pads presenting sponsor">Claim this spot</a></div>`;
function parksPage() {
  const P = PK.parks, cities = [...new Set(P.map(x => x.city))].sort(), byId = Object.fromEntries(P.map(x => [x.id, x]));
  const wx = WX_CITIES.filter(c => P.some(x => x.city === c[0]));
  return `<div class="page-hero pk-hero"><div class="wrap"><div class="tr-find pk-find"><span>Pick your town:</span><div class="tdo-chips">${cities.map(c => `<a class="chip" href="#parks" data-pick="${esc(c)}">${esc(c)}</a>`).join("")}<a class="chip" href="#parks" data-pick="all">All towns</a></div></div><span class="kicker">Things to Do · Kids</span><h1>Parks &amp; <span>Splash Pads</span></h1><p>Free splash pads and the best playgrounds for kids in Temple, Belton, Killeen, Harker Heights and Waco, with whether each one is covered, has a toddler area or an accessible playground, plus splash pad seasons and a heat check.</p></div></div>
<section class="block"><div class="wrap">
${PK_SPONSOR}
<h2 class="list-head">Best <span>for…</span></h2>
<div class="tr-picks">${PK.picks.map(p => { const t = byId[p[1]]; return t ? `<a class="tr-pick" href="#${esc(t.id)}"><span class="gf-when">${esc(p[0])}</span><b>${esc(t.n)}</b><small>${esc(t.city)}</small><p>${esc(p[2])}</p></a>` : ""; }).join("")}</div>
<h2 class="list-head" id="parks">Parks <span>&amp; splash pads</span></h2>
<div class="cm-stats"><div><b>${P.filter(x => x.splash).length}</b><span>free splash pads</span></div><div><b>${P.length}</b><span>parks</span></div><div><b>${P.filter(x => x.access).length}</b><span>accessible playgrounds</span></div><div><b>${cities.length}</b><span>towns</span></div></div>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: splash pad, shade, Belton, accessible..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">Everything</button><button class="chip" data-v="Splash pad">Splash pads</button><button class="chip" data-v="Playground">Playgrounds only</button></div><div class="tdo-chips" id="cm-feat"><button class="chip on" data-v="all">Any features</button>${PK_FEATS.map(f => `<button class="chip" data-v="${f[0]}">${esc(f[1])}</button>`).join("")}</div></div>
<p class="hs-note"><b>Covered</b> and <b>Toddler area</b> only say "Yes" when the city confirms it. Most cities don't list these yet, so many say "Not confirmed." If you know, <a href="/contact/?topic=tip">tell us</a> and we'll check and update the card.</p>
<div class="cm-map-wrap"><div id="cm-map" class="cm-map" role="region" aria-label="Map of parks and splash pads"></div><p class="hs-note">Pins are approximate, placed near each town. Tap a card's Map link for exact directions. Map data © OpenStreetMap contributors.</p></div>
<div class="cm-grid">${P.map(pkCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another town or feature.</p>
<h2 class="list-head" id="park-weather">Good day for <span>the park?</span></h2>
<div class="gw"><div class="tdo-chips" id="gw-city">${wx.map((c, i) => `<button class="chip${i === 0 ? " on" : ""}" data-city="${esc(c[0])}" data-lat="${c[1]}" data-lon="${c[2]}">${esc(c[0])}</button>`).join("")}</div><div class="gw-out" id="gw-out"><p class="sb-when">Loading the National Weather Service forecast…</p></div>
<p class="hs-note">Ratings use the NWS daytime forecast. On hot days, touch slides and swings before kids do: metal, plastic and dark surfaces in full sun can burn skin. Go early or late, bring water and sunscreen, and take breaks in the shade.</p></div>
<div class="explainer"><h3>Splash pad basics</h3><ul><li><b>Seasons:</b> most 254 splash pads run from May or Memorial Day into September or early October and are off the rest of the year.</li><li><b>Swim diapers and swimwear:</b> cities require swimwear, and Belton bans diaper changes within 6 feet of the water.</li><li><b>No food or glass on the pad,</b> and no bikes, scooters or skates. Bring drinking water; splash pad water isn't for drinking.</li><li><b>Adults supervise.</b> Surfaces get slippery, and there are no lifeguards.</li></ul></div>
<p class="hs-note">Run a park or splash pad we missed, or spot a closure? <a href="/contact/?topic=tip">Send it to us</a>.</p>
${guideExtras("parks")}
${PK_SPONSOR}
<script>document.querySelectorAll(".tr-find [data-pick]").forEach(a=>a.addEventListener("click",function(){var b=document.querySelector('#cm-city [data-v="'+this.dataset.pick+'"]');if(b)b.click();}));</script>
</div></section>`;
}
const PARKS_PROMO = `<a class="bld-promo" href="/parks/"><b>Parks &amp; Splash Pads in the 254</b><span>Free splash pads and the best playgrounds for kids, with covered, toddler and accessible details. →</span></a>`;
// ---------- City Services ----------
const svb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/services.js"), "utf8"), svb); } catch (e) { dataErr("services.js", e); }
const SV = svb.window.SERVICES || { cities: [], counties: [] };
const svTel = n => `<a href="tel:+1${n.replace(/\D/g, "")}">${esc(n)}</a>`;
const svPhones = ph => `<ul class="sv-ph">${ph.map(([l, n]) => `<li><span>${esc(l)}</span> ${svTel(n)}</li>`).join("")}</ul>`;
const svSrc = src => `<p class="cm-src">Sources: ${src.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(" · ")}</p>`;
const svLinks = l => l && l.length ? `<p class="sv-links">${l.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(" ")}</p>` : "";
const svCity = c => `<article class="cm-card sv-card" id="${esc(c.id)}"><div class="cm-top"><span class="cm-st">${esc(c.county)} County</span><a class="cm-type" href="${esc(c.site)}" target="_blank" rel="noopener">City website</a></div><h3>${esc(c.n)}</h3>
<p class="sv-911">Emergency: <a href="tel:911">911</a></p>${svPhones(c.phones)}
${c.trash ? `<p class="cm-d"><b>Trash and recycling:</b> ${esc(c.trash)}${c.trashUrl ? ` <a href="${esc(c.trashUrl)}" target="_blank" rel="noopener">Schedule</a>` : ""}</p>` : ""}${c.er ? `<p class="cm-d"><b>Nearest ER:</b> ${esc(c.er)}</p>` : ""}${svLinks(c.links)}${svSrc(c.src)}</article>`;
const svCounty = c => `<article class="cm-card sv-card" id="${esc(c.id)}"><div class="cm-top"><span class="cm-st">County</span></div><h3>${esc(c.n)}</h3>${svPhones(c.phones)}${c.text ? `<p class="cm-d">${esc(c.text)}</p>` : ""}${svLinks(c.links)}${svSrc(c.src)}</article>`;
const SV_SPONSOR = `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>City Services in the 254 presented by: your business here</b><span>Put your business in front of every new resident setting up water, trash and power. One sponsor at a time, always labeled.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="City Services presenting sponsor">Claim this spot</a></div>`;
function cityServicesPage() {
  return `<div class="page-hero"><div class="wrap"><span class="kicker">Living Here · Services</span><h1>City Services <span>in the 254</span></h1><p>Police, fire and animal control non-emergency numbers, city hall, water and trash, nearest ER and how to start or stop service in Temple, Belton, Killeen, Harker Heights, Copperas Cove, Waco and more. Every number comes from an official city or county page.</p></div></div>
<section class="block"><div class="wrap">
<div class="sv-alert"><b>Emergency? Call 911.</b> Fire, crime in progress, a crash with injuries or someone who can't breathe: call or text 911. The numbers on this page are for everything else.</div>
<p class="sv-jump">${SV.cities.map(c => `<a href="#${esc(c.id)}">${esc(c.n)}</a>`).join("")}<a href="#counties">Counties</a><a href="#power">Power outages</a><a href="#dps">Driver license</a></p>
${SV_SPONSOR}
<h2 class="list-head" id="cities">Non-emergency numbers <span>by city</span></h2>
<div class="cm-grid">${SV.cities.map(svCity).join("")}</div>
<h2 class="list-head" id="power">Power <span>outages</span></h2>
<div class="explainer"><ul><li><b>Most of the 254 (Oncor):</b> report an outage at ${svTel("888-313-4747")} or <a href="https://www.oncor.com/outages" target="_blank" rel="noopener">oncor.com/outages</a>. Oncor owns the lines; your bill may come from a different retail company.</li><li><b>Lampasas:</b> the city runs its own electric utility. Call ${svTel("512-556-3988")}.</li><li><b>Downed line?</b> Stay away and call 911.</li><li>Live outage and weather alerts are on <a href="/right-now/">Right Now in the 254</a>.</li></ul></div>
<h2 class="list-head" id="counties">County offices: <span>sheriff, tax office &amp; car tags</span></h2>
<div class="cm-grid">${SV.counties.map(svCounty).join("")}</div>
<h2 class="list-head" id="dps">Driver license <span>(DPS)</span></h2>
<div class="explainer"><ul><li><b>Appointments only at most offices.</b> Book at <a href="https://www.dps.texas.gov/section/driver-license/driver-license-services-appointments" target="_blank" rel="noopener">Texas DPS Driver License appointments</a>.</li><li>DPS has driver license offices in Killeen, Temple, Waco, Gatesville and Lampasas. Many renewals can be done online first.</li><li>New to Texas? You have 90 days to get a Texas license. See <a href="/moving-to-fort-hood/">Moving to Fort Hood</a> for the full checklist.</li></ul></div>
<div class="explainer"><h3>Good to know</h3><ul><li><b>Holiday trash changes</b> are on <a href="/holiday-hours/">Holiday Hours in the 254</a>.</li><li><b>Who's your mayor?</b> See <a href="/local-government/">Who Runs the 254</a>.</li><li><b>Number wrong or missing?</b> <a href="/contact/?topic=tip">Tell us</a> and we'll check it against the city's page.</li></ul></div>
${guideExtras("city-services")}
${SV_SPONSOR}
</div></section>`;
}
const SV_PROMO = `<a class="bld-promo" href="/city-services/"><b>City Services in the 254</b><span>Police and fire non-emergency numbers, water, trash and power for every city. →</span></a>`;
// ---------- Holiday hours + Food help ----------
const hpb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/help.js"), "utf8"), hpb); } catch (e) { dataErr("help.js", e); }
const HP = hpb.window.HELP || { hours: [], meals: [], pantries: [], holiday: { name: "Holiday", label: "" } };
const hpCard = x => `<article class="cm-card hp-card" id="${esc(x.id)}"><div class="cm-top"><span class="cm-st">${esc(x.type)}</span></div><h3>${esc(x.n)}</h3>
${x.trash ? `<p class="cm-d"><b>🗑 Trash and recycling:</b> ${esc(x.trash)}</p>` : ""}${x.offices ? `<p class="cm-d"><b>${x.type === "Store" ? "🛒 Hours" : x.type === "Transit" ? "🚌 Service" : "🏛 Offices"}:</b> ${esc(x.offices)}</p>` : ""}${x.library ? `<p class="cm-d"><b>📚 Library:</b> ${esc(x.library)}</p>` : ""}${x.transit ? `<p class="cm-d"><b>🚌 Transit:</b> ${esc(x.transit)}</p>` : ""}
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></article>`;
const HP_SPONSOR = `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>Holiday Hours in the 254 presented by: your business here</b><span>Put your business in front of everyone checking what's open and when the trash runs over the holidays. One sponsor at a time, always labeled.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="Holiday Hours presenting sponsor">Claim this spot</a></div>`;
function holidayHoursPage() {
  const H = HP.hours, cities = H.filter(x => x.type === "City" || x.type === "County"), other = H.filter(x => !(x.type === "City" || x.type === "County"));
  const next = H.filter(x => x.xmas || x.ny);
  return `<div class="page-hero"><div class="wrap"><span class="kicker">Live · Holidays</span><h1>Holiday Hours <span>in the 254</span></h1><p>${esc(HP.holiday.label)}: trash and recycling pickup changes, city office and library closures, the HOP, post offices, banks and store hours for Temple, Killeen, Belton, Harker Heights, Copperas Cove and Waco. Every line comes from an official source.</p></div></div>
<section class="block"><div class="wrap">
${HP_SPONSOR}
<h2 class="list-head" id="trash">Trash pickup <span>&amp; city closures</span></h2>
<p class="hs-note"><b>Heads up:</b> ${HP.headsUp ? esc(HP.headsUp) + " " : ""}Emergency services, 911 and police and fire keep working through every holiday.</p>
<div class="cm-grid">${cities.map(hpCard).join("")}</div>
<h2 class="list-head" id="stores">Post office, banks, <span>transit &amp; stores</span></h2>
<div class="cm-grid">${other.map(hpCard).join("")}</div>
${next.length ? `<h2 class="list-head" id="christmas">Christmas <span>&amp; New Year's</span></h2><p class="hs-note">Already posted for Friday, Dec. 25 and Friday, Jan. 1. We'll add more as cities post them.</p><div class="gf-events">${next.map(x => `<div class="gf-ev"><span class="gf-when">${esc(x.type)}</span><h3>${esc(x.n)}</h3>${x.xmas ? `<p><b>Christmas:</b> ${esc(x.xmas)}</p>` : ""}${x.ny ? `<p><b>New Year's:</b> ${esc(x.ny)}</p>` : ""}</div>`).join("")}</div>` : ""}
<div class="explainer"><h3>Good to know</h3><ul><li><b>Store hours can vary by location.</b> Chains post company-wide holiday hours; call your store if it matters.</li><li><b>Not on the list?</b> If a city or county hasn't posted its schedule, we say so and link the page to check.</li><li><b>Need a free meal or groceries?</b> See <a href="/food-help/">Free Meals &amp; Food Help in the 254</a>.</li><li><b>Non-emergency police, water or trash numbers?</b> See <a href="/city-services/">City Services in the 254</a>.</li></ul></div>
${guideExtras("holiday-hours")}
${HP_SPONSOR}
</div></section>`;
}
function foodHelpPage() {
  const today = new Date().toISOString().slice(0, 10), M = HP.meals.filter(x => x.e >= today), P = HP.pantries, cities = [...new Set(P.map(x => x.city))];
  return `<div class="page-hero"><div class="wrap"><span class="kicker">Living Here · Help</span><h1>Free Meals &amp; <span>Food Help</span></h1><p>Free holiday meals, hot meals and food pantries in Temple, Belton, Killeen, Copperas Cove, Waco, Gatesville and Lampasas, with hours and any ID rules. No one should go hungry in the 254.</p></div></div>
<section class="block"><div class="wrap">
<div class="explainer"><h3>Need help right now?</h3><ul><li><b>Call 2-1-1</b> (or visit <a href="https://www.211texas.org" target="_blank" rel="noopener">211texas.org</a>) for food, housing and utility help near you, 24 hours a day.</li><li><b>Find a pantry by ZIP code:</b> <a href="https://www.centraltexasfoodbank.org/find-food-now" target="_blank" rel="noopener">Central Texas Food Bank: Find Food Now</a>. SNAP application help: 855-366-3401.</li></ul></div>
<h2 class="list-head" id="holiday-meals">Free holiday <span>meals</span></h2>
${M.length ? `<div class="gf-events">${M.map(x => `<div class="gf-ev" id="${esc(x.id)}"><span class="gf-when">${esc(x.when)} · ${esc(x.city)}</span><h3><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.n)}</a></h3><p>${esc(x.d)}</p><p class="hs-note">📍 ${esc(x.where)} · Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></div>`).join("")}</div>` : `<p class="sb-when">No upcoming holiday meals posted yet. Check back as organizers announce them.</p>`}
<p class="hs-note">Hosting a free community meal? <a href="/contact/?topic=tip">Tell us</a> and we'll add it after we confirm the details.</p>
<h2 class="list-head" id="pantries">Food pantries <span>&amp; hot meals</span></h2>
<div class="cm-grid">${P.map(x => `<article class="cm-card" id="${esc(x.id)}"><div class="cm-top"><span class="cm-st">${esc(x.kind)}</span><span class="cm-type">${esc(x.city)}</span></div><h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)} · <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + x.where + ", TX")}" target="_blank" rel="noopener">Map ↗</a></p><ul class="tr-info"><li>🕒 <b>Hours:</b> ${esc(x.hours)}</li></ul><p class="cm-d">${esc(x.d)}</p><p class="gf-act"><a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">Details ↗</a></p><p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></article>`).join("")}</div>
<div class="explainer"><h3>Before you go</h3><ul><li><b>Hours change around holidays.</b> Call ahead, especially Thanksgiving and Christmas weeks.</li><li><b>Bring an ID</b> if the listing says so. Many pantries limit visits to once a week or once a month.</li><li><b>Want to help?</b> Most of these pantries take volunteers and donations. Call them or check their sites.</li></ul></div>
${guideExtras("food-help")}
</div></section>`;
}
const HELP_PROMO = `<a class="bld-promo" href="/holiday-hours/"><b>Holiday Hours in the 254</b><span>Trash pickup changes, city closures, post offices, banks and store hours for ${HP.holiday.name}. →</span></a><a class="bld-promo" href="/food-help/"><b>Free Meals &amp; Food Help</b><span>Free holiday meals, hot meals and food pantries across the 254. →</span></a>`;
// ---------- Theater & Live Music ----------
const arb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/arts.js"), "utf8"), arb); } catch (e) { dataErr("arts.js", e); }
const AR = arb.window.ARTS || { places: [], picks: [] };
const AR_KINDS = ["Theater", "College & University", "Symphony & Dance", "Live Music", "Concert Hall & Arena", "Free Concert Series", "Classes"];
const AR_FEATS = [["free", "Free"], ["kids", "Good for kids"], ["family", "Family"], ["date", "Date night"], ["outdoor", "Outdoors"], ["season", "Full season"], ["food", "Food"], ["drinks", "Drinks"]];
const AR_ICON = { "Theater": "🎭", "College & University": "🎓", "Symphony & Dance": "🎻", "Live Music": "🎸", "Concert Hall & Arena": "🏟", "Free Concert Series": "🎶", "Classes": "✏️" };
const AR_RX = /theat|musical|concert|symphony|orchestra|band\b|live music|ballet|nutcracker|choir|jazz|comedy|singer|songwriter|opera|\bplay\b|a christmas carol|annie/i;
const AR_RX_D = /theat|musical|concert|symphony|orchestra|ballet|nutcracker|choir|singer|songwriter|opera|stages/i;
const arEvents = () => { const today = new Date().toISOString().slice(0, 10), until = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  return EV.events.filter(e => (AR_RX.test(e.t) || /\blive\b/i.test(e.t) || AR_RX_D.test(e.d)) && e.e >= today && e.s <= until).sort((a, b) => a.s.localeCompare(b.s)).slice(0, 18); };
const arCard = x => { const c = {}; const b = CITY_LL[x.city]; if (b) { let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c.ll = [+(b[0] + ((h % 100) - 50) / 5000).toFixed(5), +(b[1] + (((h >> 7) % 100) - 50) / 5000).toFixed(5)]; }
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + (x.where || x.city) + ", TX")}`, f = x.feats || [];
  return `<article class="cm-card tr-card ar-card" id="${esc(x.id)}" data-id="${esc(x.id)}"${c.ll ? ` data-ll="${c.ll.join(",")}" data-approx="1"` : ""} data-url="${map}" data-n="${esc(x.n)}" data-st="${esc(x.kind)}" data-city="${esc(x.city)}" data-type="${esc(x.kind)}" data-feat="${esc(f.join(" "))}" data-q="${esc((x.n + " " + x.city + " " + x.where + " " + x.kind + " " + x.d).toLowerCase())}">
<div class="cm-top"><span class="cm-st ar-kind">${AR_ICON[x.kind] || ""} ${esc(x.kind)}</span><span class="cm-type">${esc(x.city)}</span>${f.includes("free") ? `<span class="tr-badge tr-open">Free events</span>` : ""}</div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${x.where ? esc(x.where) : esc(x.city) + " (see website for location)"} · <a href="${map}" target="_blank" rel="noopener">Map ↗</a></p>
<p class="cm-d">${esc(x.d)}</p>
${f.filter(k => k !== "tickets").length ? `<p class="gf-feats">${AR_FEATS.filter(k => f.includes(k[0])).map(k => `<span>✓ ${esc(k[1])}</span>`).join("")}</p>` : ""}
<p class="gf-act"><a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">${x.kind === "Classes" ? "Classes and sign-up" : "Shows and tickets"} ↗</a></p>
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></article>`; };
const AR_SPONSOR = `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>Theater &amp; Live Music in the 254 presented by: your business here</b><span>Put your restaurant, bar, music store, dance studio or arts program in front of everyone planning a night out or a show in the 254. One sponsor at a time, always labeled. Venues never pay to be listed.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="Theater &amp; Live Music presenting sponsor">Claim this spot</a></div>`;
function artsPage() {
  const P = AR.places, cities = [...new Set(P.map(x => x.city))].sort(), byId = Object.fromEntries(P.map(x => [x.id, x])), kinds = AR_KINDS.filter(k => P.some(x => x.kind === k)), ev = arEvents();
  const evHtml = ev.length ? `<div class="gf-events">${ev.map(e => `<div class="gf-ev"><span class="gf-when">${esc(fmtD(e.s))}${e.e && e.e !== e.s ? " – " + esc(fmtD(e.e)) : ""} · ${esc(e.city)}</span><h3>${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.t)}</a>` : esc(e.t)}</h3><p>${esc(e.d)}</p><p class="hs-note">${esc(e.time || "")}${e.where ? " · " + esc(e.where) : ""}</p></div>`).join("")}</div>` : `<p class="sb-when">No shows on our calendar for the next few weeks yet. Check the venues below.</p>`;
  return `<div class="page-hero ar-hero"><div class="wrap"><div class="tr-find pk-find"><span>Pick your town:</span><div class="tdo-chips">${cities.map(c => `<a class="chip" href="#venues" data-pick="${esc(c)}">${esc(c)}</a>`).join("")}<a class="chip" href="#venues" data-pick="all">All towns</a></div></div><span class="kicker">Things to Do · Arts</span><h1>Theater &amp; <span>Live Music</span></h1><p>Where to see a play, a concert or live music in Temple, Belton, Killeen, Harker Heights, Salado and Waco: community and college theaters, the symphony, music venues, free outdoor concerts and kids' classes, with links to every season and ticket page.</p></div></div>
<section class="block"><div class="wrap">
${AR_SPONSOR}
<h2 class="list-head" id="whats-on">What's <span>on</span></h2>
<p class="hs-note">Plays, concerts and shows from our Things to Do calendar for the next 60 days. Updated every morning. Always check the venue before you go.</p>
${evHtml}
<p class="hs-note">More weekend plans: <a href="/things-to-do/">Things to Do in the 254</a>.</p>
<h2 class="list-head">Best <span>for…</span></h2>
<div class="tr-picks">${AR.picks.map(p => { const t = byId[p[1]]; return t ? `<a class="tr-pick" href="#${esc(t.id)}"><span class="gf-when">${esc(p[0])}</span><b>${esc(t.n)}</b><small>${esc(t.city)}</small><p>${esc(p[2])}</p></a>` : ""; }).join("")}</div>
<h2 class="list-head" id="venues">Theaters, venues <span>&amp; concert series</span></h2>
<div class="cm-stats"><div><b>${P.filter(x => x.kind === "Theater" || x.kind === "College & University").length}</b><span>theaters &amp; campus stages</span></div><div><b>${P.filter(x => /Live Music|Concert Hall/.test(x.kind)).length}</b><span>music venues &amp; arenas</span></div><div><b>${P.filter(x => x.kind === "Free Concert Series").length}</b><span>free concert series</span></div><div><b>${cities.length}</b><span>towns</span></div></div>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: musical, symphony, free, Waco, kids..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">Everything</button>${kinds.map(k => `<button class="chip" data-v="${esc(k)}">${esc(k)}</button>`).join("")}</div><div class="tdo-chips" id="cm-feat"><button class="chip on" data-v="all">Any features</button>${AR_FEATS.map(f => `<button class="chip" data-v="${f[0]}">${esc(f[1])}</button>`).join("")}</div></div>
<div class="cm-map-wrap"><div id="cm-map" class="cm-map" role="region" aria-label="Map of theaters and live music venues"></div><p class="hs-note">Pins are approximate, placed near each town. Tap a card's Map link for exact directions. Map data © OpenStreetMap contributors.</p></div>
<div class="cm-grid">${P.map(arCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another town or type.</p>
<div class="explainer"><h3>Good to know</h3><ul><li><b>Buy from the venue's own site.</b> Every card links to the official season or ticket page. Resale sites often charge more.</li><li><b>College shows are a great deal.</b> Baylor, UMHB, Temple College and MCC stage full plays, musicals and concerts, often for a few dollars or free.</li><li><b>Free outdoor concerts are seasonal.</b> Most run in spring, summer and early fall. Bring chairs or a blanket.</li><li><b>Holiday shows sell out.</b> The Nutcracker, A Christmas Carol and holiday musicals go fast in December, so buy early.</li></ul></div>
<p class="hs-note">Run a theater, venue or concert series we missed? <a href="/contact/?topic=tip">Send it to us</a>. Venues never pay to be listed.</p>
${guideExtras("arts")}
${AR_SPONSOR}
<script>document.querySelectorAll(".tr-find [data-pick]").forEach(a=>a.addEventListener("click",function(){var b=document.querySelector('#cm-city [data-v="'+this.dataset.pick+'"]');if(b)b.click();}));</script>
</div></section>`;
}
const ARTS_PROMO = `<a class="bld-promo" href="/arts/"><b>Theater &amp; Live Music in the 254</b><span>Plays, concerts, the symphony, live music venues and free outdoor concerts, with what's on this month. →</span></a>`;
// ---------- Where to Stay ----------
const ldb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/lodging.js"), "utf8"), ldb); } catch (e) { dataErr("lodging.js", e); }
const LD = ldb.window.LODGING || { hotels: [] };
const LD_TIERS = ["Upscale & boutique", "Mid-range", "Budget-friendly"];
const LD_FEATS = [["pool", "Pool"], ["breakfast", "Free breakfast"], ["pets", "Pet-friendly"], ["restaurant", "Restaurant or bar"], ["historic", "Historic"], ["downtown", "Walk to downtown"], ["parking", "Free parking"]];
const ldCard = x => { const c = {}; const b = CITY_LL[x.city]; if (b) { let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c.ll = [+(b[0] + ((h % 100) - 50) / 5000).toFixed(5), +(b[1] + (((h >> 7) % 100) - 50) / 5000).toFixed(5)]; }
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + x.city + ", TX")}`, fl = LD_FEATS.filter(f => (x.feats || []).includes(f[0])).map(f => f[1]);
  return `<article class="cm-card ld-card" id="${esc(x.id)}" data-id="${esc(x.id)}"${c.ll ? ` data-ll="${c.ll.join(",")}" data-approx="1"` : ""} data-url="${map}" data-n="${esc(x.n)}" data-st="${esc(x.tier)}" data-city="${esc(x.city)}" data-type="${esc(x.tier)}" data-feat="${esc((x.feats || []).join(" "))}" data-q="${esc((x.n + " " + x.city + " " + x.tier + " " + x.d + " " + fl.join(" ")).toLowerCase())}">
<div class="cm-top"><span class="cm-st ld-${cmSlug(x.tier)}">${esc(x.tier)}</span><span class="cm-type">${esc(x.city)}</span></div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)} · <a href="${map}" target="_blank" rel="noopener">Map ↗</a></p>
<p class="cm-d">${esc(x.d)}</p>
${fl.length ? `<p class="gf-feats">${fl.map(f => `<span>✓ ${esc(f)}</span>`).join("")}</p>` : ""}
<p class="gf-act"><a class="btn" href="${esc(x.book[1])}" target="_blank" rel="noopener">${esc(x.book[0])} ↗</a></p>
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></article>`; };
const LD_SPONSOR = `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>Where to Stay presented by: your hotel here</b><span>Put your hotel, inn or vacation rental at the top of the 254's lodging guide. One sponsor at a time, always labeled. Sponsors don't change the list.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="Where to Stay presenting sponsor">Claim this spot</a></div>`;
function stayPage() {
  const H = LD.hotels, cities = [...new Set(H.map(x => x.city))].sort();
  return `<div class="page-hero ld-hero"><div class="wrap"><div class="tr-find pk-find"><span>Pick your town:</span><div class="tdo-chips">${cities.map(c => `<a class="chip" href="#hotels" data-pick="${esc(c)}">${esc(c)}</a>`).join("")}<a class="chip" href="#hotels" data-pick="all">All towns</a></div></div><span class="kicker">Things to Do · Visitors</span><h1>Where to Stay <span>in the 254</span></h1><p>Hotels in Waco, Temple, Killeen, Harker Heights and Salado, from boutique and upscale to mid-range and budget-friendly, with links to book directly with each hotel.</p></div></div>
<section class="block"><div class="wrap">
${LD_SPONSOR}
<div class="ld-tiers">${LD_TIERS.map(t => `<button class="ld-tier" data-tier="${esc(t)}"><b>${esc(t)}</b><span>${H.filter(x => x.tier === t).length} places</span></button>`).join("")}</div>
<h2 class="list-head" id="hotels">Hotels <span>&amp; inns</span></h2>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: pool, pet-friendly, Silos, Fort Hood..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">All price levels</button>${LD_TIERS.map(t => `<button class="chip" data-v="${esc(t)}">${esc(t)}</button>`).join("")}</div><div class="tdo-chips" id="cm-feat"><button class="chip on" data-v="all">Any amenities</button>${LD_FEATS.map(f => `<button class="chip" data-v="${f[0]}">${esc(f[1])}</button>`).join("")}</div></div>
<div class="cm-map-wrap"><div id="cm-map" class="cm-map" role="region" aria-label="Map of hotels"></div><p class="hs-note">Pins are approximate, placed near each town. Map data © OpenStreetMap contributors.</p></div>
<div class="cm-grid">${H.map(ldCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another town or price level.</p>
<p class="hs-note">Price levels are our guide to what to expect, not quotes; rates change daily, so check the hotel's site for your dates. Every "Book" button goes to the hotel's or brand's own site. We don't use affiliate links and no hotel paid to be listed. Run a hotel, inn or B&amp;B in the 254? <a href="/contact/?topic=tip">Tell us</a>.</p>
<div class="explainer"><h3>Booking tips for the 254</h3><ul><li><b>Book early for big weekends:</b> Baylor home football games, graduations at Fort Hood and Baylor, and big events at the Silos fill Waco and Killeen rooms fast.</li><li><b>Military and government rates:</b> many chain hotels near Fort Hood offer them. Ask the hotel directly.</li><li><b>Hospital visits in Temple:</b> the Hilton Garden Inn is across from Baylor Scott and White Medical Center.</li><li><b>Booking direct</b> usually gets you the hotel's loyalty points and makes changes easier.</li></ul></div>
<p class="hs-note">See also: <a href="/youth-sports/">Youth Sports</a> for tournament weekends, <a href="/trails/">Trails &amp; Hiking</a>, <a href="/golf/">Golf</a> and <a href="/sip-the-254/">Sip the 254</a>.</p>
${guideExtras("stay")}
${LD_SPONSOR}
<script>document.querySelectorAll(".tr-find [data-pick]").forEach(a=>a.addEventListener("click",function(){var b=document.querySelector('#cm-city [data-v="'+this.dataset.pick+'"]');if(b)b.click();}));document.querySelectorAll(".ld-tier").forEach(a=>a.addEventListener("click",function(){var b=document.querySelector('#cm-type [data-v="'+this.dataset.tier+'"]');if(b){b.click();document.getElementById("hotels").scrollIntoView({behavior:"smooth"});}}));</script>
</div></section>`;
}
const STAY_PROMO = `<a class="bld-promo" href="/stay/"><b>Where to Stay in the 254</b><span>Hotels from boutique to budget in Waco, Temple, Killeen and Salado, with direct booking links. →</span></a>`;
// ---------- Child Care / Daycare ----------
const dcb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/daycare.js"), "utf8"), dcb); } catch (e) { dataErr("daycare.js", e); }
const DC = dcb.window.DAYCARE || { centers: [] };
const DC_FEATS = [["infant", "Infants"], ["school", "Before/after school"], ["pickup", "School pickup"], ["night", "Night care"], ["parttime", "Part-time or drop-in"], ["weekend", "Weekends"], ["meals", "Meals provided"], ["subsidy", "Takes state scholarships"], ["accredited", "Accredited"]];
const dcCard = x => { let ll = x.ll, ap = false; const b = CITY_LL[x.city]; if (!ll && b) { let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; ll = [+(b[0] + ((h % 100) - 50) / 5000).toFixed(5), +(b[1] + (((h >> 7) % 100) - 50) / 5000).toFixed(5)]; ap = true; }
  const full = `${x.addr}, ${x.city}, TX ${x.zip}`, dir = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(full)}`, rec = `https://childcare.hhs.texas.gov/Public/OperationDetails?operationId=${x.op}`, kind = x.hs ? "Head Start" : "Licensed center";
  const fl = DC_FEATS.filter(f => x.f.includes(f[0]) && f[0] !== "subsidy").map(f => f[1]);
  return `<article class="cm-card dc-card" id="${esc(x.id)}" data-id="${esc(x.id)}"${ll ? ` data-ll="${ll.join(",")}"${ap ? ` data-approx="1"` : ""}` : ""} data-url="${dir}" data-n="${esc(x.n)}" data-st="${kind}" data-city="${esc(x.city)}" data-type="${kind}" data-feat="${esc(x.f.join(" "))}" data-q="${esc((x.n + " " + x.city + " " + x.addr + " " + x.zip + " " + kind + " " + x.ages.join(" ") + " " + fl.join(" ")).toLowerCase())}">
<div class="cm-top"><span class="cm-st dc-${x.hs ? "hs" : "lc"}">${kind}</span><span class="cm-type">${esc(x.city)}</span>${x.f.includes("subsidy") ? `<span class="tr-badge tr-open">Takes state scholarships</span>` : ""}</div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(full)}</p>
<ul class="tr-info"><li>👶 <b>Licensed for:</b> ${esc(x.ages.join(", "))}</li><li>🕒 <b>Hours:</b> ${x.hours ? esc(x.days + ", " + x.hours) : "Call to confirm"}</li>${x.cap ? `<li>🏫 <b>Licensed capacity:</b> ${x.cap} children</li>` : ""}</ul>
${fl.length ? `<p class="gf-feats">${fl.map(f => `<span>✓ ${esc(f)}</span>`).join("")}</p>` : ""}
<p class="gf-act dc-act"><a class="btn" href="${dir}" target="_blank" rel="noopener">Map / Directions ↗</a>${x.phone ? `<a class="btn btn-ghost" href="tel:${x.phone.replace(/\D/g, "")}">Call ${esc(x.phone)}</a>` : ""}${x.web ? `<a href="${esc(x.web)}" target="_blank" rel="noopener nofollow">Website ↗</a>` : ""}<a href="${rec}" target="_blank" rel="noopener">State inspection record ↗</a></p>
<p class="cm-src">Source: Texas HHSC Child Care Regulation, operation #${esc(x.op)}</p></article>`; };
// Child Care presenting sponsor: Strolling Stage & Co. (Nov. 24, 2026).
const DC_SPONSOR = `<div class="sp-spot sp-sold"><span class="sp-tag">Sponsor</span><a class="sp-logo" href="https://strollingstageco.com/?utm_source=254txinsider&amp;utm_medium=sponsor&amp;utm_campaign=child_care" target="_blank" rel="sponsored noopener"><img src="/assets/sponsors/strolling-stage-co.webp" alt="Strolling Stage &amp; Co. logo" width="200" height="120" loading="lazy"></a><div><b>Child Care in the 254 presented by Strolling Stage &amp; Co.</b><span>Theater and creative drama classes for ages 2 to 12, taught weekly at preschools and child-care centers in Temple, Belton and across Central Texas. Ten-week sessions, no registration fee. Ask your child's school about classes.</span></div><a class="btn" href="https://strollingstageco.com/?utm_source=254txinsider&amp;utm_medium=sponsor&amp;utm_campaign=child_care" target="_blank" rel="sponsored noopener">See classes</a></div>`;
function daycarePage() {
  const C = DC.centers, main = ["Temple", "Belton", "Killeen", "Harker Heights", "Copperas Cove", "Waco"], cities = [...new Set(C.map(x => x.city))].sort((a, b) => (main.indexOf(a) < 0 ? 99 : main.indexOf(a)) - (main.indexOf(b) < 0 ? 99 : main.indexOf(b)) || a.localeCompare(b));
  const lc = C.filter(x => !x.hs), hs = C.filter(x => x.hs), n = k => C.filter(x => x.f.includes(k)).length;
  return `<div class="page-hero dc-hero"><div class="wrap"><div class="tr-find pk-find"><span>Pick your town:</span><div class="tdo-chips">${cities.map(c => `<a class="chip" href="#centers" data-pick="${esc(c)}">${esc(c)} <small>${C.filter(x => x.city === c).length}</small></a>`).join("")}<a class="chip" href="#centers" data-pick="all">All towns</a></div></div><span class="kicker">Education · Families</span><h1>Child Care <span>&amp; Daycare in the 254</span></h1><p>Every state-licensed child care center in Temple, Belton, Killeen, Harker Heights, Copperas Cove, Waco and nearby towns, with hours, ages, directions and a link to each center's state inspection record. Plus help paying for care and free pre-K.</p></div></div>
<section class="block"><div class="wrap">
${DC_SPONSOR}
<div class="cm-stats"><div><b>${C.length}</b><span>licensed centers</span></div><div><b>${n("infant")}</b><span>licensed for infants</span></div><div><b>${n("subsidy")}</b><span>take state scholarships</span></div><div><b>${n("night")}</b><span>offer night care</span></div></div>
<h2 class="list-head" id="centers">Licensed <span>centers</span></h2>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: name, street, ZIP, infant, Head Start..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">All centers</button><button class="chip" data-v="Licensed center">Daycare centers (${lc.length})</button><button class="chip" data-v="Head Start">Head Start (${hs.length})</button></div><div class="tdo-chips" id="cm-feat"><button class="chip on" data-v="all">Any need</button>${DC_FEATS.map(f => `<button class="chip" data-v="${f[0]}">${esc(f[1])}</button>`).join("")}</div></div>
<p class="hs-note"><b>Ages show what each center is licensed to serve, not open spots.</b> Call to check openings and prices. We don't rate daycares, and no center paid to be listed. Tap <b>State inspection record</b> on any card to see its inspections and any violations, straight from the state.</p>
<div class="cm-map-wrap"><div id="cm-map" class="cm-map" role="region" aria-label="Map of licensed child care centers"></div><p class="hs-note">Pins are placed from each center's address with the U.S. Census geocoder. Faded pins couldn't be matched and sit near the town center, so use the card's Map / Directions button. Map data © OpenStreetMap contributors.</p></div>
<div class="cm-grid dc-collapsed" id="dc-grid">${lc.map((x, i) => i < 24 ? dcCard(x) : dcCard(x).replace('class="cm-card dc-card"', 'class="cm-card dc-card dc-more"')).join("")}</div>
<p class="dc-showall" id="dc-showall"><button class="btn" type="button" id="dc-all">Show all ${lc.length} daycare centers</button> <span class="hs-note">or pick a town or need above</span></p>
<h2 class="list-head" id="head-start">Head <span>Start</span></h2>
<p>Head Start and Early Head Start are free federally funded programs for young children. Most spots go to families who meet income rules, and children in foster care or experiencing homelessness also qualify. Call the center or the program that runs it to apply.</p>
<div class="cm-grid">${hs.map(dcCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another town or need.</p>
<p class="hs-note">This list covers licensed child care centers that the state shows as open, not temporarily closed, and with no current corrective or adverse action, as of ${esc(DC.updated)}. It leaves out home-based daycares and school-age-only programs. To see those, or to check any provider, use the state's <a href="https://childcare.hhs.texas.gov/Public/ChildCareSearch" target="_blank" rel="noopener">Search Texas Child Care</a>. Run a center and see something wrong? <a href="/contact/?topic=tip">Tell us</a>.</p>
<h2 class="list-head" id="help-paying">Help <span>paying for care</span></h2>
<div class="gf-events">
<div class="gf-ev"><span class="gf-when">State scholarships</span><h3>Texas Child Care Services</h3><p>The Texas Workforce Commission's Child Care Services program gives scholarships to eligible families with children under 13, so parents can work, look for work, or go to school or job training. You apply online through a Parent Central account, and there may be a waitlist. Centers marked "Takes state scholarships" accept it.</p><p class="hs-note"><a href="https://www.childcare.texas.gov/for-families/child-care-scholarships" target="_blank" rel="noopener">Child care scholarships ↗</a> · <a href="https://www.twc.texas.gov/programs/child-care/for-parents" target="_blank" rel="noopener">TWC help for parents ↗</a></p></div>
<div class="gf-ev"><span class="gf-when">Free pre-K</span><h3>Public pre-K for 3- and 4-year-olds</h3><p>Texas school districts offer free pre-K to eligible 4-year-olds, and to 3-year-olds where the district runs a program. Children can qualify if they're learning English, meet income rules, are experiencing homelessness, have been in foster care, or have a parent on active duty or injured or killed on active duty. Ask your school district about enrollment.</p><p class="hs-note"><a href="https://www.childcare.texas.gov/for-families/types-of-child-care/public-prekindergarten" target="_blank" rel="noopener">Public pre-K eligibility ↗</a> · <a href="https://tea.texas.gov/educators/early-childhood-education/early-childhood-education-faqs" target="_blank" rel="noopener">TEA pre-K FAQs ↗</a></p></div>
<div class="gf-ev"><span class="gf-when">Military families</span><h3>Fort Hood child care and fee help</h3><p>On-post child development centers, family child care and the school-age center are requested through MilitaryChildCare.com. When on-post care isn't available, the Military Child Care in Your Neighborhood program can help pay for an approved off-post provider; Child Care Aware of America runs it.</p><p class="hs-note"><a href="https://cavazos.armymwr.com/programs/child-development-centers" target="_blank" rel="noopener">Fort Hood child development centers ↗</a> · <a href="https://militaryonesource.mil/resources/millife-guides/child-care" target="_blank" rel="noopener">Military OneSource child care ↗</a></p></div>
</div>
<div class="explainer" id="tour-checklist"><h3>Daycare tour checklist</h3><ul><li><b>Check the state record first.</b> Tap "State inspection record" and read the recent inspections and any violations before you visit.</li><li><b>Ask about ratios and staff.</b> How many kids per teacher in your child's room, and how long have the lead teachers been there?</li><li><b>Watch a classroom.</b> Are kids engaged, are diapering and handwashing areas clean, and do teachers get down on the kids' level?</li><li><b>Safety:</b> how pickup works and who can sign out your child, the door and visitor policy, and the plan for storms, fires and lockdowns.</li><li><b>Illness and meals:</b> when a sick child has to stay home, what food is served, and how allergies are handled.</li><li><b>Costs in writing:</b> weekly tuition, registration and supply fees, late pickup fees, and whether you pay during holidays and vacations.</li></ul></div>
<div class="explainer"><h3>Get on waitlists early</h3><ul><li><b>Infant rooms fill first.</b> Many parents get on two or three waitlists months before they need care.</li><li><b>Ask what the waitlist costs</b> and whether the fee comes off your first payment.</li><li><b>Check in every few weeks.</b> Spots open when families move, which happens a lot around Fort Hood.</li></ul></div>
<p class="hs-note">See also: <a href="/parks/">Parks &amp; Splash Pads</a> and <a href="/youth-sports/">Youth Sports</a>.</p>
${guideExtras("child-care")}
${DC_SPONSOR}
<script>document.querySelectorAll(".tr-find [data-pick]").forEach(a=>a.addEventListener("click",function(){var b=document.querySelector('#cm-city [data-v="'+this.dataset.pick+'"]');if(b)b.click();}));(function(){var g=document.getElementById("dc-grid"),w=document.getElementById("dc-showall");function open(){if(g)g.classList.remove("dc-collapsed");if(w)w.hidden=true;}document.getElementById("dc-all").addEventListener("click",open);["cm-city","cm-type","cm-feat"].forEach(function(id){var e=document.getElementById(id);if(e)e.addEventListener("click",open,true);});var q=document.getElementById("cm-q");if(q)q.addEventListener("input",open);if(location.hash&&location.hash.length>1)open();})();</script>
</div></section>`;
}
const DC_PROMO = `<a class="bld-promo" href="/child-care/"><b>Child Care &amp; Daycare in the 254</b><span>Every licensed center with hours, ages, directions and state inspection records, plus help paying for care. →</span></a>`;
// ---------- Christmas lights & holiday guide ----------
const hlb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/holiday.js"), "utf8"), hlb); } catch (e) { dataErr("holiday.js", e); }
const HL = hlb.window.HOLIDAY || { displays: [], events: [] };
const HL_RX = /christmas|holiday|santa|parade|tree lighting|lights|wonderland|kringle|jingle|yuletide|mistletoe|nutcracker|carol|krist kindl|stroll|rink|frost fest|polar express|grinch/i;
const hlDate = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const hlKind = t => /parade/i.test(t) ? "Parade" : /santa/i.test(t) ? "Santa" : /market|bazaar|marketplace/i.test(t) ? "Holiday market" : /nutcracker|carol|concert|theatre|musical|annie|screening|matinee|christmas celebration|baylor christmas|toy story/i.test(t) ? "Show" : /light|wonderland|tree|rink|fire engine|silos|plaza|krawl|stroll|chisholm|village/i.test(t) ? "Festival & lights" : "Festival & lights";
const HL_NO = /black christmas|endless summer|rockslide|beach boys/i;
const hlEvents = () => { const today = new Date().toISOString().slice(0, 10);
  return [...EV.events.filter(e => HL_RX.test(e.t + " " + e.d) && !HL_NO.test(e.t) && e.e >= today && e.s <= "2027-01-06"), ...(HL.events || [])].sort((a, b) => a.s.localeCompare(b.s)); };
const hlDispCard = x => { const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + x.where + ", TX")}`, ext = /^https?:/.test(x.src[1]);
  return `<article class="cm-card hl-card" id="${esc(x.id)}" data-id="${esc(x.id)}" data-n="${esc(x.n)}" data-city="${esc(x.city)}" data-type="Light display" data-feat="${esc(x.feats.join(" "))}" data-q="${esc((x.n + " " + x.city + " " + x.where + " " + x.kind + " lights " + x.d).toLowerCase())}">
<div class="cm-top"><span class="cm-st hl-disp">${esc(x.kind)}</span><span class="cm-type">${esc(x.city)}</span><span class="tr-badge ${x.confirmed ? "tr-open" : "tr-check"}">${x.confirmed ? "2026 dates confirmed" : "2026 dates not posted yet"}</span></div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)} · <a href="${map}" target="_blank" rel="noopener">Map / Directions ↗</a></p>
<ul class="tr-info">${x.confirmed ? `<li>📅 <b>When:</b> ${esc(x.dates)}</li>` : `<li>📅 <b>Last year:</b> ${esc(x.last)}</li>`}<li>🎟️ <b>Cost:</b> ${esc(x.cost)}</li></ul>
<p class="cm-d">${esc(x.d)}</p>
<p class="cm-src">Source: <a href="${esc(x.src[1])}"${ext ? ` target="_blank" rel="noopener"` : ""}>${esc(x.src[0])}</a>${x.confirmed ? "" : ". Check before you go."}</p></article>`; };
const hlEvCard = e => { const k = hlKind(e.t), when = e.s === e.e ? hlDate(e.s) : `${hlDate(e.s)}-${hlDate(e.e)}`, f = (e.cats || []).concat(/free/i.test(e.d) ? ["free"] : []);
  return `<article class="cm-card hl-card hl-ev" data-id="${esc(cmSlug(e.t + e.s))}" data-n="${esc(e.t)}" data-city="${esc(e.city)}" data-type="${k}" data-feat="${esc(f.join(" "))}" data-q="${esc((e.t + " " + e.city + " " + e.where + " " + k + " " + e.d).toLowerCase())}">
<div class="cm-top"><span class="cm-st hl-${cmSlug(k)}">${k}</span><span class="cm-type">${esc(e.city)}</span><span class="tr-badge tr-open">${esc(when)}</span></div>
<h3>${esc(e.t)}</h3><p class="cm-where">📍 ${esc(e.where)}${e.time ? ` · 🕒 ${esc(e.time)}` : ""}</p>
<p class="cm-d">${esc(e.d)}</p>
${e.url ? `<p class="gf-act"><a class="btn" href="${esc(e.url)}" target="_blank" rel="noopener">Event details ↗</a></p>` : ""}</article>`; };
const HL_SPONSOR = `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>Holiday Lights in the 254 presented by: your business here</b><span>Put your business in front of every 254 family planning a holiday night out. One sponsor at a time, always labeled. Sponsors don't change the list.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="Holiday guide presenting sponsor">Claim this spot</a></div>`;
function holidayPage() {
  const D = HL.displays, E = hlEvents(), cities = [...new Set(D.map(x => x.city).concat(E.map(e => e.city)))].sort(), kinds = ["Light display", "Festival & lights", "Parade", "Santa", "Holiday market", "Show"];
  return `<div class="page-hero hl-hero"><div class="wrap"><div class="tr-find pk-find"><span>Pick your town:</span><div class="tdo-chips">${cities.map(c => `<a class="chip" href="#holiday" data-pick="${esc(c)}">${esc(c)}</a>`).join("")}<a class="chip" href="#holiday" data-pick="all">All towns</a></div></div><span class="kicker">Things to Do · Holidays</span><h1>Christmas Lights <span>&amp; Holiday Events</span></h1><p>Where to see Christmas lights in Temple, Belton, Killeen, Harker Heights, Copperas Cove, Salado and Waco: drive-thru displays, lights tours, parades, tree lightings, Santa visits and holiday markets, with dates and directions.</p></div></div>
<section class="block"><div class="wrap">
${HL_SPONSOR}
<div class="cm-stats"><div><b>${D.length}</b><span>light displays &amp; festivals</span></div><div><b>${E.length}</b><span>holiday events</span></div><div><b>${E.filter(e => hlKind(e.t) === "Parade").length + D.filter(x => x.kind === "Parade").length}</b><span>parades</span></div><div><b>${cities.length}</b><span>towns</span></div></div>
<h2 class="list-head" id="holiday">Lights <span>&amp; events</span></h2>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: drive-thru, parade, Santa, Salado..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">Everything</button>${kinds.map(k => `<button class="chip" data-v="${k}">${k === "Light display" ? "Light displays" : k === "Parade" ? "Parades" : k === "Holiday market" ? "Markets" : k === "Show" ? "Shows & concerts" : k}</button>`).join("")}</div><div class="tdo-chips" id="cm-feat"><button class="chip on" data-v="all">Any</button><button class="chip" data-v="drive">Drive-thru</button><button class="chip" data-v="walk">Walk-thru</button><button class="chip" data-v="free">Free</button><button class="chip" data-v="kids">Good with kids</button><button class="chip" data-v="santa">Santa</button></div></div>
<p class="hs-note"><b>Dates change.</b> Cards marked "2026 dates confirmed" come from the organizer's 2026 listing. Cards marked "2026 dates not posted yet" show last year's schedule from the linked source, so check before you go. We update this guide as organizers post dates.</p>
<h3 class="hl-sub">Light displays &amp; festivals</h3>
<div class="cm-grid">${D.map(hlDispCard).join("")}</div>
<h3 class="hl-sub" id="calendar">Holiday calendar</h3>
<div class="cm-grid">${E.map(hlEvCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another town or type.</p>
<div class="explainer"><h3>Tips for a lights night</h3><ul><li><b>Go on a weeknight</b> for the big drive-thru displays; weekends and the week before Christmas bring long lines.</li><li><b>Bring cash and check prices first.</b> Some displays charge per car and some charge per person.</li><li><b>Dress for the cold.</b> Walk-thru displays and parades can feel much colder after dark.</li><li><b>Parades:</b> arrive early, and expect downtown street closures around the route.</li><li><b>Plan dinner nearby:</b> see <a href="/things-to-do/">Things to Do</a> and <a href="/sip-the-254/">Sip the 254</a>.</li></ul></div>
${guideExtras("christmas-lights")}
<p class="hs-note">Know a light display, parade or holiday event we missed? <a href="/contact/?topic=tip">Send it to us</a> with a link to the organizer.</p>
${HL_SPONSOR}
<script>document.querySelectorAll(".tr-find [data-pick]").forEach(a=>a.addEventListener("click",function(){var b=document.querySelector('#cm-city [data-v="'+this.dataset.pick+'"]');if(b)b.click();}));</script>
</div></section>`;
}
const HOLIDAY_PROMO = `<a class="bld-promo" href="/christmas-lights/"><b>Christmas Lights &amp; Holiday Events in the 254</b><span>Drive-thru light displays, parades, tree lightings, Santa and holiday markets in every town. →</span></a>`;
// ---------- Visit Waco ----------
const vsb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/visit.js"), "utf8"), vsb); } catch (e) { dataErr("visit.js", e); }
const VW = vsb.window.VISIT || { places: [], itineraries: [] };
const VW_FEATS = [["free", "Free"], ["kids", "Good with kids"], ["rainy", "Rainy day"], ["outdoors", "Outdoors"], ["food", "Food & drink"]];
const vwCard = x => { const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + x.where + ", Waco, TX")}`, ext = /^https?:/.test(x.src[1]);
  return `<article class="cm-card vw-card" id="${esc(x.id)}" data-id="${esc(x.id)}" data-n="${esc(x.n)}" data-city="Waco" data-type="${esc(x.kind)}" data-feat="${esc(x.feats.join(" "))}" data-q="${esc((x.n + " " + x.kind + " " + x.where + " " + x.d).toLowerCase())}">
<div class="cm-top"><span class="cm-st vw-${cmSlug(x.kind)}">${esc(x.kind)}</span>${x.feats.includes("free") ? `<span class="tr-badge tr-open">Free</span>` : ""}</div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)}, Waco · <a href="${map}" target="_blank" rel="noopener">Map / Directions ↗</a></p>
<ul class="tr-info"><li>🕒 <b>Hours:</b> ${esc(x.hours)}</li><li>🎟️ <b>Cost:</b> ${esc(x.cost)}</li></ul>
<p class="cm-d">${esc(x.d)}</p>${x.tip ? `<p class="hs-note"><b>Tip:</b> ${esc(x.tip)}</p>` : ""}
<p class="cm-src">Source: <a href="${esc(x.src[1])}"${ext ? ` target="_blank" rel="noopener"` : ""}>${esc(x.src[0])}</a>. Hours and prices change, so check before you go.</p></article>`; };
const VW_SPONSOR = `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>Visit Waco presented by: your business here</b><span>Reach visitors planning a Waco trip. One sponsor at a time, always labeled. Sponsors don't change the guide.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="Visit Waco presenting sponsor">Claim this spot</a></div>`;
function visitWacoPage() {
  const P = VW.places, kinds = [...new Set(P.map(x => x.kind))], wh = LD.hotels.filter(x => x.city === "Waco"), wn = WN.places.filter(x => x.city === "Waco");
  return `<div class="page-hero vw-hero"><div class="wrap"><span class="kicker">Things to Do · Visitors</span><h1>Visit <span>Waco</span></h1><p>Things to do in Waco, Texas: Magnolia Market at the Silos, Waco Mammoth National Monument, the Dr Pepper Museum, Cameron Park Zoo, Baylor and the Brazos riverfront, with hours, prices, free things to do, itineraries and where to stay.</p></div></div>
<section class="block"><div class="wrap">
${VW_SPONSOR}
<h2 class="list-head" id="attractions">Top <span>things to do</span></h2>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: Silos, free, kids, museum..."><div class="tdo-chips" id="cm-city" hidden><button class="chip on" data-v="all">All</button></div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">Everything</button>${kinds.map(k => `<button class="chip" data-v="${esc(k)}">${esc(k)}</button>`).join("")}</div><div class="tdo-chips" id="cm-feat"><button class="chip on" data-v="all">Any</button>${VW_FEATS.map(f => `<button class="chip" data-v="${f[0]}">${esc(f[1])}</button>`).join("")}</div></div>
<div class="cm-grid">${P.map(vwCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another type.</p>
<h2 class="list-head" id="itineraries">Plan <span>your trip</span></h2>
<div class="gf-events">${VW.itineraries.map(i => `<div class="gf-ev"><span class="gf-when">Itinerary</span><h3>${esc(i.n)}</h3><ul class="vw-steps">${i.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>`).join("")}</div>
<h2 class="list-head" id="stay">Where to <span>stay &amp; sip</span></h2>
<div class="gf-events"><div class="gf-ev"><span class="gf-when">Hotels</span><h3>Waco hotels</h3><p>${wh.map(h => `<a href="/stay/#${esc(h.id)}">${esc(h.n)}</a> <small>(${esc(h.tier)})</small>`).join(" · ")}</p><p class="hs-note"><a href="/stay/">All 254 hotels with direct booking links →</a></p></div>
<div class="gf-ev"><span class="gf-when">Wine</span><h3>Waco wineries &amp; wine bars</h3><p>${wn.map(w => `<a href="/sip-the-254/">${esc(w.n)}</a> <small>(${esc(w.type)})</small>`).join(" · ")}</p><p class="hs-note"><a href="/sip-the-254/">Sip the 254 →</a></p></div>
<div class="gf-ev"><span class="gf-when">This weekend</span><h3>Events in Waco</h3><p>Concerts, markets, Baylor games and holiday events, updated daily.</p><p class="hs-note"><a href="/things-to-do/">Things to Do in the 254 →</a> · <a href="/christmas-lights/">Christmas lights →</a></p></div></div>
<div class="explainer"><h3>Good to know</h3><ul><li><b>Silos parking:</b> check Magnolia's visit page for current parking before you go; downtown fills up on Saturdays.</li><li><b>Baylor game days</b> fill downtown hotels, parking and restaurants. Check the Baylor schedule before you book.</li><li><b>Sundays:</b> the Silos shops close on Sundays, so plan museums, the zoo or the riverwalk that day.</li><li><b>Summer heat:</b> do outdoor stops early, and save museums for the afternoon.</li></ul></div>
${guideExtras("visit-waco")}
${VW_SPONSOR}
</div></section>`;
}
const VISIT_PROMO = `<a class="bld-promo" href="/visit-waco/"><b>Visit Waco</b><span>The Silos, Waco Mammoth, Dr Pepper Museum, the zoo, free things to do and itineraries. →</span></a>`;
// ---------- Moving to Fort Hood ----------
const FH_SPONSOR = `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>Moving to Fort Hood presented by: your business here</b><span>Reach military families the week they arrive. One sponsor at a time, always labeled.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="Moving to Fort Hood presenting sponsor">Claim this spot</a></div>`;
function fortHoodPage() {
  const L = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`;
  return `<div class="page-hero fh-hero"><div class="wrap"><span class="kicker">Living in the 254 · Military</span><h1>Moving to <span>Fort Hood</span></h1><p>A newcomer's guide to Fort Hood (formerly Fort Cavazos) and Killeen, Harker Heights, Copperas Cove, Nolanville, Belton and Temple: getting on post, housing, schools, child care, registering your car, and settling in.</p></div></div>
<section class="block"><div class="wrap narrow">
${FH_SPONSOR}
<p class="hs-note"><b>The name:</b> the post was renamed Fort Cavazos in 2023 and redesignated Fort Hood in 2025, now honoring World War I hero Col. Robert B. Hood. Older signs, websites and paperwork may still say Fort Cavazos. ${L("Fort Hood: redesignation", "https://home.army.mil/hood/index.php/about/fort-cavazos-redesignation")}</p>
<div class="fh-gate" id="checklist"><div><span class="kicker">Free download</span><h2>Get the Fort Hood Newcomer Checklist (PDF)</h2><p>A printable 3-page checklist for your first 90 days: passes, firearms registration, housing deadlines, schools, child care, car registration and the official links, all in one place. Subscribe to our free weekly newsletter and download it right away.</p></div>
<form name="fort-hood-checklist" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/moving-to-fort-hood/checklist/"><input type="hidden" name="form-name" value="fort-hood-checklist"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p><input type="email" name="email" placeholder="you@email.com" required aria-label="Email address"><select name="arriving" aria-label="When are you arriving?"><option value="">When are you arriving?</option><option>Already here</option><option>Within 30 days</option><option>1-3 months</option><option>3+ months</option></select><button class="btn" type="submit">Subscribe &amp; Download</button><small>Free weekly newsletter. Unsubscribe anytime. We never sell your email.</small></form></div>
<h2 class="list-head" id="first-week">Your first <span>week</span></h2>
<div class="gf-events">
<div class="gf-ev"><span class="gf-when">Soldiers</span><h3>Sign in at the Reception Center</h3><p>Soldiers in-process through the Fort Hood Installation Reception Center, which runs 24/7. Bring your orders.</p><p class="hs-note">${L("Fort Hood: Installation Reception Center", "https://home.army.mil/hood/my-fort/soldiers/Fort-Hood-Installation-Reception-Center")}</p></div>
<div class="gf-ev"><span class="gf-when">Visitors &amp; family</span><h3>Getting on post</h3><p>Everyone 18 and older in a vehicle needs a DoD ID card or an installation pass. Visitors get passes at the Marvin Leath Visitors Welcome Center off I-14 at T.J. Mills Blvd., open 5 a.m. to 9 p.m. daily, or apply online first to save time. Bring a REAL ID or another accepted ID.</p><p class="hs-note">${L("Fort Hood: Visitor information", "https://home.army.mil/hood/my-fort/visitor-information")} · ${L("Apply for a pass online", "https://pass.aie.army.mil")}</p></div>
<div class="gf-ev"><span class="gf-when">Firearms</span><h3>Register firearms first</h3><p>Anyone arriving with a privately owned firearm must register it in person at the Visitors Welcome Center before trying to come on post.</p><p class="hs-note">${L("Fort Hood: Reception Center info", "https://home.army.mil/hood/my-fort/soldiers/Fort-Hood-Installation-Reception-Center")}</p></div>
</div>
<h2 class="list-head" id="housing">Housing <span>on or off post</span></h2>
<p>On-post family housing is privatized and open to service members E-1 and up with a family housing requirement. Apply within 30 days of arriving to keep your eligibility date. The Housing Services Office also helps with off-post searches, lease reviews and landlord problems. Most off-post families live in Killeen, Harker Heights or Copperas Cove, a short drive from the gates, with Nolanville, Belton and Temple a bit farther.</p>
<p class="hs-note">${L("Military OneSource: Fort Hood housing", "https://installations.militaryonesource.mil/military-installation/fort-hood/housing/government-housing")} · ${L("Fort Hood: PCS inbound", "https://home.army.mil/hood/index.php/my-fort/permanent-change-station/permanent-change-station-inbound")} · <a href="/real-estate/#fort-cavazos">Our BAH and housing corner</a></p>
<h2 class="list-head" id="schools">Schools <span>&amp; child care</span></h2>
<p>Killeen ISD runs all the public schools on post; there are no DoD schools on Fort Hood. Off post, your address decides the district: Killeen ISD covers Killeen, Harker Heights and Nolanville, and Copperas Cove, Belton and Temple have their own districts. Children of active-duty service members qualify for free public pre-K.</p>
<p class="hs-note">${L("Military OneSource: Fort Hood schools", "https://installations.militaryonesource.mil/military-installation/fort-hood/education/education")} · ${L("Texas Education Agency", "https://tea.texas.gov")} · <a href="/child-care/">Every licensed daycare in the 254</a> (on-post care is requested through MilitaryChildCare.com)</p>
<h2 class="list-head" id="car">Your car <span>&amp; license</span></h2>
<p>New Texas residents have 30 days to register a vehicle and 90 days to get a Texas driver license. Active-duty service members have special rules for registration and licensing, so check TxDMV's military page before you pay new-resident fees. Vehicle registration is done at the county tax office (Bell County for Killeen, Harker Heights, Belton and Temple; Coryell County for Copperas Cove and Gatesville).</p>
<p class="hs-note">${L("TxDMV: New to Texas", "https://www.txdmv.gov/motorists/new-to-texas")} · ${L("TxDMV: For our troops", "https://www.txdmv.gov/motorists/for-our-troops")} · ${L("Texas DPS: Moving to Texas", "https://www.dps.texas.gov/section/driver-license/moving-texas")}</p>
<h2 class="list-head" id="settle">Settling <span>in</span></h2>
<div class="gf-events">
<div class="gf-ev"><span class="gf-when">Family help</span><h3>Army Community Service</h3><p>ACS runs relocation help, the newcomers brief, loan closets and family programs.</p><p class="hs-note">${L("Fort Hood: Newcomers", "https://home.army.mil/hood/index.php/my-fort/newcomers")}</p></div>
<div class="gf-ev"><span class="gf-when">Things to do</span><h3>Weekends in the 254</h3><p>Parks and splash pads, youth sports, trails, golf, wineries and events across Bell and Coryell counties.</p><p class="hs-note"><a href="/parks/">Parks</a> · <a href="/youth-sports/">Youth Sports</a> · <a href="/trails/">Trails</a> · <a href="/things-to-do/">Things to Do</a></p></div>
<div class="gf-ev"><span class="gf-when">Before the movers</span><h3>Where to stay</h3><p>Hotels in Killeen and Harker Heights are the closest to post.</p><p class="hs-note"><a href="/stay/">Where to Stay in the 254</a></p></div>
<div class="gf-ev"><span class="gf-when">News</span><h3>Stay current</h3><p>Weather, traffic on I-14 and I-35, school closings and Killeen news.</p><p class="hs-note"><a href="/right-now/">Right Now in the 254</a> · <a href="/killeen/">Killeen news</a> · <a href="/traffic/">Traffic</a></p></div>
</div>
<p class="hs-note"><a href="#checklist">Get the printable newcomer checklist (PDF) →</a></p>
${guideExtras("moving-to-fort-hood")}
<p class="hs-note">Rules and hours on post change. Always confirm with the linked official Army, Military OneSource and Texas pages. Spot something out of date? <a href="/contact/?topic=tip">Tell us</a>.</p>
${FH_SPONSOR}
</div></section>`;
}
const FH_PROMO = `<a class="bld-promo" href="/moving-to-fort-hood/"><b>Moving to Fort Hood?</b><span>Getting on post, housing, schools, child care and registering your car. →</span></a>`;
// ---------- Right Now in the 254 ----------
const RN_SCHOOLS = [["Killeen ISD", "https://www.killeenisd.org"], ["Temple ISD", "https://www.tisd.org"], ["Belton ISD", "https://www.bisd.net"], ["Copperas Cove ISD", "https://www.ccisd.com"], ["Salado ISD", "https://www.saladoisd.org"], ["Waco ISD", "https://www.wacoisd.org"], ["Midway ISD", "https://www.midwayisd.org"]];
function rightNowPage() {
  const L = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`, pts = [["Temple", 31.0982, -97.3428], ["Killeen", 31.1171, -97.7278], ["Waco", 31.5493, -97.1467], ["Belton", 31.0560, -97.4645], ["Copperas Cove", 31.1241, -97.9031]];
  return `<div class="page-hero rn-hero"><div class="wrap"><span class="kicker">Living in the 254 · Live</span><h1>Right Now <span>in the 254</span></h1><p>Weather warnings, school closings, burn bans, lake levels, power outages and road conditions for Temple, Belton, Killeen, Harker Heights, Copperas Cove and Waco, in one place.</p></div></div>
<section class="block"><div class="wrap narrow">
<h2 class="list-head" id="alerts">Weather <span>alerts</span></h2>
<div id="rn-alerts" class="rn-alerts"><p class="sb-when">Checking the National Weather Service for active alerts…</p></div>
<p class="hs-note">Live from the National Weather Service. Full forecast and radar: <a href="/weather/">254 Weather Center</a>.</p>
<h2 class="list-head" id="schools">School <span>closings</span></h2>
<p>Districts post weather closings and delays on their own websites and social pages first, and send texts and emails to parents. Make sure your school has your current phone number.</p>
<div class="rn-links">${RN_SCHOOLS.map(s => L(s[0], s[1])).join("")}</div>
<h2 class="list-head" id="burn-bans">Burn <span>bans</span></h2>
<p>County judges and commissioners courts set burn bans, and they change with the weather. The Texas A&amp;M Forest Service keeps the statewide map of which counties have a ban, updated daily. Check it before burning brush, trash or a fire pit.</p>
<div class="rn-links">${L("Texas A&amp;M Forest Service: burn bans", "https://tfsweb.tamu.edu")}</div>
<h2 class="list-head" id="lakes">Lake <span>levels</span></h2>
<p>Belton Lake, Stillhouse Hollow and Lake Waco levels, percent full and flood-pool status, from the Texas Water Development Board's Water Data for Texas.</p>
<div class="rn-links">${L("Belton Lake", "https://waterdatafortexas.org/reservoirs/individual/belton")}${L("Stillhouse Hollow and area lakes", "https://www.waterdatafortexas.org/reservoirs/region/brazos-g")}${L("Lake Waco", "https://waterdatafortexas.org/reservoirs/municipal/waco")}${L("Lakes in flood pool", "https://www.waterdatafortexas.org/reservoirs/flood")}</div>
<h2 class="list-head" id="power">Power <span>outages</span></h2>
<p>Most of the 254 is on Oncor's lines. Report an outage by texting OUT to 66267, calling 888-313-4747 or using the outage map. If you're served by a co-op, use your co-op's outage line.</p>
<div class="rn-links">${L("Oncor outage map", "https://stormcenter.oncor.com")}${L("Oncor Storm Center", "https://www.oncor.com/content/oncorwww/us/en/storm-page.html")}</div>
<h2 class="list-head" id="roads">Roads</h2>
<p>Closures and construction on I-35, I-14 and state highways come from TxDOT. Our traffic page has the live map.</p>
<div class="rn-links"><a href="/traffic/">254 Traffic</a>${L("DriveTexas road conditions", "https://drivetexas.org")}</div>
${guideExtras("right-now")}
<script>(function(){var P=${JSON.stringify(pts)},out=document.getElementById("rn-alerts"),seen={},rows=[];Promise.all(P.map(function(p){return fetch("https://api.weather.gov/alerts/active?point="+p[1]+","+p[2],{headers:{Accept:"application/geo+json"}}).then(function(r){return r.json()}).then(function(j){(j.features||[]).forEach(function(f){var a=f.properties,k=a.id;if(seen[k]){seen[k].towns.push(p[0]);return;}seen[k]={a:a,towns:[p[0]]};rows.push(seen[k]);});}).catch(function(){});})).then(function(){if(!rows.length){out.innerHTML='<p class="rn-ok">✅ No active National Weather Service alerts for Temple, Belton, Killeen, Copperas Cove or Waco right now.</p>';return;}out.innerHTML=rows.map(function(r){var a=r.a,e=function(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};return '<div class="rn-alert rn-'+e((a.severity||"").toLowerCase())+'"><b>'+e(a.event)+'</b> <small>'+e(r.towns.join(", "))+'</small><p>'+e(a.headline)+'</p></div>';}).join("");});})();</script>
</div></section>`;
}
const RN_PROMO = `<a class="bld-promo" href="/right-now/"><b>Right Now in the 254</b><span>Weather alerts, school closings, burn bans, lake levels and power outages in one place. →</span></a>`;
// ---------- Local guides: dog parks, swimming, school calendars, jobs ----------
const lcb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/local.js"), "utf8"), lcb); } catch (e) { dataErr("local.js", e); }
const LC = lcb.window.LOCAL || { dogparks: [], swim: [], schools: [], employers: [], help: [] };
const lcMap = (n, w) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(n + ", " + w + ", TX")}`;
const lcFilters = (ph, cities, types, feats, tl) => `<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="${ph}"><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"${types.length ? "" : " hidden"}><button class="chip on" data-v="all">${tl || "Everything"}</button>${types.map(t => `<button class="chip" data-v="${esc(t)}">${esc(t)}</button>`).join("")}</div><div class="tdo-chips" id="cm-feat"><button class="chip on" data-v="all">Any</button>${feats.map(f => `<button class="chip" data-v="${f[0]}">${esc(f[1])}</button>`).join("")}</div></div>`;
const LC_SP = (what, who, spot) => `<div class="sp-spot"><span class="sp-tag">Sponsor spot</span><div><b>${what} presented by: your business here</b><span>${who} One sponsor at a time, always labeled. Sponsors don't change the list.</span></div><a class="btn" href="/advertise/#advertise-form" data-adspot="${spot}">Claim this spot</a></div>`;
const DP_FEATS = [["small", "Small-dog area"], ["fenced", "Fenced"], ["agility", "Agility course"], ["water", "Water for dogs"], ["free", "Free"]];
const dpCard = x => `<article class="cm-card" id="${esc(x.id)}" data-id="${esc(x.id)}" data-n="${esc(x.n)}" data-city="${esc(x.city)}" data-type="Dog park" data-feat="${esc(x.feats.join(" "))}" data-q="${esc((x.n + " " + x.city + " " + x.where + " " + x.d).toLowerCase())}">
<div class="cm-top"><span class="cm-st lc-dog">Dog park</span><span class="cm-type">${esc(x.city)}</span>${x.feats.includes("free") ? `<span class="tr-badge tr-open">Free</span>` : ""}</div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)} · <a href="${lcMap(x.n, x.city)}" target="_blank" rel="noopener">Map / Directions ↗</a></p>
<ul class="tr-info"><li>🕒 <b>Hours:</b> ${esc(x.hours)}</li>${x.feats.includes("small") ? `<li>🐕 <b>Separate small-dog area</b></li>` : ""}</ul>
<p class="cm-d">${esc(x.d)}</p><p class="hs-note"><b>Rules:</b> ${esc(x.rules)}</p>
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a></p></article>`;
function dogParksPage() {
  const D = LC.dogparks, cities = [...new Set(D.map(x => x.city))];
  return `<div class="page-hero lc-hero-dog"><div class="wrap"><span class="kicker">Things to Do · Outdoors</span><h1>Dog Parks <span>in the 254</span></h1><p>Off-leash dog parks in Killeen, Harker Heights, Temple, Copperas Cove and Nolanville, with hours, small-dog areas, rules and directions from each city.</p></div></div>
<section class="block"><div class="wrap">
${LC_SP("Dog Parks in the 254", "Reach dog owners across Central Texas.", "Dog parks presenting sponsor")}
<h2 class="list-head" id="dog-parks">Off-leash <span>dog parks</span></h2>
${lcFilters("Search: Killeen, small dogs, agility...", cities, [], DP_FEATS)}
<div class="cm-grid">${D.map(dpCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another town.</p>
<div class="explainer"><h3>Good to know</h3><ul><li><b>Waco:</b> the city does not have a public dog park right now. The HOT Dog Park on Steinbeck Bend closed in September 2024. We'll add a Waco park when one opens.</li><li><b>Belton:</b> the city's parks page doesn't list a dog park. If that changes, we'll add it.</li><li><b>Bring:</b> water, bags and your dog's shot records. Most parks require current vaccines.</li><li><b>Hot days:</b> go early or late; turf and gravel get hot on paws.</li><li><b>More outdoors:</b> <a href="/trails/">dog-friendly trails</a> and <a href="/parks/">parks &amp; splash pads</a>.</li></ul></div>
${guideExtras("dog-parks")}
<p class="hs-note">Know a public dog park we missed? <a href="/contact/?topic=tip">Send it to us</a> with a link to the city's page.</p>
</div></section>`;
}
const SW_FEATS = [["indoor", "Indoor / year-round"], ["kids", "Good with kids"], ["slides", "Water slides"], ["beach", "Lake beach"], ["lessons", "Swim lessons"]];
const swCard = x => `<article class="cm-card" id="${esc(x.id)}" data-id="${esc(x.id)}" data-n="${esc(x.n)}" data-city="${esc(x.city)}" data-type="${esc(x.kind)}" data-feat="${esc(x.feats.join(" "))}" data-q="${esc((x.n + " " + x.city + " " + x.kind + " " + x.where + " " + x.d).toLowerCase())}">
<div class="cm-top"><span class="cm-st lc-${cmSlug(x.kind)}">${esc(x.kind)}</span><span class="cm-type">${esc(x.city)}</span>${x.feats.includes("indoor") ? `<span class="tr-badge tr-open">Open now</span>` : `<span class="tr-badge tr-check">Seasonal</span>`}</div>
<h3>${esc(x.n)}</h3><p class="cm-where">📍 ${esc(x.where)} · <a href="${lcMap(x.n, x.city === "Belton Lake" || x.city === "Stillhouse Hollow" ? "Belton" : x.city === "Lake Waco" ? "Waco" : x.city)}" target="_blank" rel="noopener">Map / Directions ↗</a></p>
<ul class="tr-info"><li>📅 <b>Season:</b> ${esc(x.season)}</li><li>🕒 <b>Hours:</b> ${esc(x.hours)}</li><li>🎟️ <b>Cost:</b> ${esc(x.cost)}</li></ul>
<p class="cm-d">${esc(x.d)}</p>
<p class="cm-src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a>. Hours and prices change, so check before you go.</p></article>`;
function swimmingPage() {
  const S = LC.swim, cities = [...new Set(S.map(x => x.city))], kinds = [...new Set(S.map(x => x.kind))];
  return `<div class="page-hero lc-hero-swim"><div class="wrap"><span class="kicker">Things to Do · Outdoors</span><h1>Pools <span>&amp; Swimming Spots</span></h1><p>Public pools, water parks, indoor pools open year-round and lake swim beaches in Temple, Killeen, Harker Heights, Copperas Cove, Belton Lake, Stillhouse Hollow and Waco.</p></div></div>
<section class="block"><div class="wrap">
${LC_SP("Pools & Swimming in the 254", "Reach families planning their swim days.", "Swimming guide presenting sponsor")}
<p class="hs-note"><b>Right now (late fall):</b> the outdoor city pools and water parks are closed until summer, and the Corps of Engineers beaches on Belton Lake reopen March 1, 2027. The indoor pools in Waco and Temple are open year-round.</p>
<h2 class="list-head" id="pools">Pools, water parks <span>&amp; beaches</span></h2>
${lcFilters("Search: indoor, water park, Belton Lake...", cities, kinds, SW_FEATS, "All types")}
<div class="cm-grid">${S.map(swCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches. Try another town or type.</p>
<div class="explainer"><h3>Lake safety</h3><ul><li><b>Swim at the marked beaches.</b> The Corps of Engineers allows swimming outside restricted areas, but strongly recommends designated swim beaches.</li><li><b>Wear a life jacket</b> and never swim alone. Lake levels and drop-offs change.</li><li><b>Check closures</b> before you drive out; parks close for floods, construction and the off-season.</li><li><b>Splash pads:</b> see our <a href="/parks/">Parks &amp; Splash Pads guide</a>.</li></ul></div>
${guideExtras("swimming")}
</div></section>`;
}
function schoolCalendarsPage() {
  const C = LC.schools;
  const row = x => `<tr id="${esc(x.id)}"><th scope="row"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.n)} ↗</a><small>${esc(x.towns)}</small></th><td>${esc(x.thanks)}</td><td>${esc(x.winter)}</td><td>${esc(x.back)}</td><td>${esc(x.spring)}</td><td>${esc(x.last)}</td></tr>`;
  return `<div class="page-hero lc-hero-school"><div class="wrap"><span class="kicker">Education · Families</span><h1>School Calendars <span>2026-27</span></h1><p>Thanksgiving break, winter break, spring break and the last day of school for Killeen, Temple, Belton, Copperas Cove, Salado, Waco and Midway ISDs, side by side.</p></div></div>
<section class="block"><div class="wrap">
${LC_SP("School Calendars", "Reach 254 parents all year.", "School calendars presenting sponsor")}
<div class="sc-wrap"><table class="sc-table"><thead><tr><th>District</th><th>Thanksgiving</th><th>Winter break</th><th>Back in January</th><th>Spring break 2027</th><th>Last day</th></tr></thead><tbody>${C.map(row).join("")}</tbody></table></div>
<div class="gf-events">${C.filter(x => x.note).map(x => `<div class="gf-ev"><span class="gf-when">${esc(x.n)}</span><p>${esc(x.note)}</p></div>`).join("")}</div>
<p class="hs-note"><b>Check before you book.</b> Dates are from each district's adopted 2026-27 calendar. Districts can add make-up days after bad weather, so confirm on the district's own calendar (linked above) before you plan travel or child care.</p>
<div class="explainer"><h3>Weather closings</h3><p>Districts post closings and delays on their own websites and social pages first, and text parents. Our <a href="/right-now/">Right Now page</a> links every district and shows live weather alerts. Need care on days off? See <a href="/child-care/">every licensed daycare in the 254</a>.</p></div>
${guideExtras("school-calendars")}
</div></section>`;
}
// ---------- Churches + Daily Bible ----------
const fab = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/faith.js"), "utf8"), fab); } catch (e) { dataErr("faith.js", e); }
const FA = fab.window.FAITH || { churches: [], bible: [] };
const CH_FEATS = [["nursery", "Kids care during service"], ["school", "Private school"], ["preschool", "Preschool / Day Out"], ["spanish", "Spanish service"], ["lang", "Other languages"]];
const CH_DENOMS = ["Baptist", "Catholic", "Methodist", "Non-denominational", "Lutheran", "Episcopal", "Presbyterian", "Church of Christ", "Assemblies of God", "Latter-day Saints", "Other"];
const chCard = x => { const embed = "https://www.google.com/maps?q=" + encodeURIComponent(x.addr) + "&output=embed", dir = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(x.addr), yes = f => x.feats.includes(f);
  return `<article class="cm-card ch-card" id="${esc(x.id)}" data-n="${esc(x.n)}" data-city="${esc(x.city)}" data-type="${esc(x.denom)}" data-feat="${esc(x.feats.join(" "))}" data-q="${esc((x.n + " " + x.city + " " + x.denom + " " + x.sub + " " + x.addr + " " + x.langs + " " + x.school).toLowerCase())}">
<div class="cm-top"><span class="cm-st ch-${cmSlug(x.denom)}">${esc(x.denom)}</span><span class="cm-type">${esc(x.city)}</span>${yes("spanish") ? '<span class="tr-badge tr-open">Español</span>' : ""}</div>
<h3>${esc(x.n)}</h3>${x.sub ? `<p class="ch-sub">${esc(x.sub)}</p>` : ""}<p class="cm-where">📍 ${esc(x.addr)} · <a href="${dir}" target="_blank" rel="noopener">Directions ↗</a></p>
<ul class="tr-info ch-times">${x.times.map(t => `<li>🕒 ${esc(t)}</li>`).join("")}</ul>
<ul class="tr-info"><li>👶 <b>Kids during service:</b> ${x.kids ? esc(x.kids) : "Not listed on the church's site. Call to ask."}</li>${x.school ? `<li>🏫 <b>${yes("school") ? "School" : "Preschool / weekday"}:</b> ${esc(x.school)}</li>` : ""}${x.langs ? `<li>🌐 <b>Languages:</b> ${esc(x.langs)}</li>` : ""}</ul>
${x.note ? `<p class="cm-d">${esc(x.note)}</p>` : ""}<details class="ch-map"><summary>Show map</summary><iframe title="Map: ${esc(x.n)}" src="${embed}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></details>
<p class="cm-src">Times from <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.srcname || "the church's website")}</a>, checked ${esc(gDate(FA.updated))}. Holiday schedules change, so check before you go.</p></article>`; };
const CH_FORM = `<div class="fh-gate" id="add-your-church"><div><span class="kicker">Churches</span><h2>Add or update your church</h2><p>Free, and every church is welcome. Send your service times and a link to your church's website or Facebook page, and we'll add it after we check the times there. Churches don't pay to be listed, and sponsors don't change the list.</p></div>
<form name="church-listing" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/churches/thanks/"><input type="hidden" name="form-name" value="church-listing"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p><input name="church" placeholder="Church name" required aria-label="Church name"><input name="town" placeholder="Town" required aria-label="Town"><input name="denomination" placeholder="Denomination (Baptist, Catholic...)" aria-label="Denomination"><input type="url" name="website" placeholder="Website or Facebook link" required aria-label="Website"><input name="times" placeholder="Service times" aria-label="Service times"><input name="extras" placeholder="Nursery? School? Spanish service?" aria-label="Extras"><input type="email" name="email" placeholder="Your email (not published)" aria-label="Email"><button class="btn" type="submit">Send it</button></form></div>`;
function churchesPage() {
  const C = FA.churches, cities = [...new Set(C.map(x => x.city))], denoms = CH_DENOMS.filter(d => C.some(x => x.denom === d));
  const latest = FA.bible[FA.bible.length - 1];
  return `<div class="page-hero ch-hero"><div class="wrap"><span class="kicker">Living in the 254 · Faith</span><h1>Churches <span>in the 254</span></h1><p>Find a church in Temple, Belton, Killeen, Harker Heights, Copperas Cove, Salado, Waco and nearby: Sunday service and Mass times, denomination, maps, nursery and kids' programs during service, church schools and Spanish services.</p></div></div>
<section class="block"><div class="wrap">
${LC_SP("Churches in the 254", "Reach families looking for a church home.", "Churches page presenting sponsor")}
${latest ? `<a class="bld-promo" href="/daily-bible/${esc(latest.id)}/"><b>Today's Daily Bible: ${esc(latest.title)}</b><span>Read the chapter, what it means in plain words, and a short prayer. →</span></a>` : ""}
<h2 class="list-head" id="churches">Find a <span>church</span></h2>
${lcFilters("Search: Baptist, Spanish, Killeen, nursery...", cities, denoms, CH_FEATS, "All denominations")}
<div class="cm-grid">${C.map(chCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>No church matches yet. Try another town, or <a href="#add-your-church">tell us about one</a>.</p>
<p class="hs-note"><b>Growing list.</b> We list a church only after checking its times on its own website, so this starts with ${C.length} churches and grows every week. Don't see yours? Add it below.</p>
${CH_FORM}
<div class="explainer"><h3>Good to know</h3><ul><li><b>Christmas and Easter</b> schedules change. Most churches post special service times a few weeks ahead.</li><li><b>Kids:</b> many churches have a nursery or kids' classes during service even if the website doesn't say. Call the church office to ask.</li><li><b>Military families:</b> Fort Hood also has chapels on post. See our <a href="/moving-to-fort-hood/">Moving to Fort Hood guide</a>.</li><li><b>Need child care during the week?</b> See <a href="/child-care/">every licensed daycare in the 254</a>.</li></ul></div>
${guideExtras("churches")}
</div></section>`;
}
const bibleUrl = b => "/daily-bible/" + b.id + "/";
function biblePost(b) {
  const i = FA.bible.indexOf(b), prev = FA.bible[i - 1], nxt = FA.bible[i + 1];
  return `<div class="page-hero bb-hero"><div class="wrap narrow"><span class="kicker">Daily Bible · ${esc(gDate(b.date))}</span><h1>${esc(b.title)}</h1><p>${esc(b.sum)}</p></div></div>
<section class="block"><div class="wrap narrow bb-post">
<p class="hs-note">By 254 Texas Insider · Scripture: King James Version (public domain) · <a href="#prayer">Skip to today's prayer</a></p>
<h2 class="list-head" id="read">Read ${esc(b.book)} <span>${b.ch}</span></h2>
<div class="bb-text">${b.v.map((t, k) => `<p id="v${k + 1}"><sup>${k + 1}</sup> ${esc(t)}</p>`).join("")}</div>
<h2 class="list-head" id="meaning">What it <span>means</span></h2>
${b.mean.map(p => `<p>${esc(p)}</p>`).join("")}
<div class="explainer"><h3>For today</h3><p>${esc(b.today)}</p></div>
<div class="bb-prayer" id="prayer"><span class="kicker">Today's prayer</span><p>${esc(b.prayer)}</p></div>
<p class="gf-act">${prev ? `<a class="btn ghost" href="${bibleUrl(prev)}">← ${esc(prev.book + " " + prev.ch)}</a> ` : ""}${nxt ? `<a class="btn" href="${bibleUrl(nxt)}">${esc(nxt.book + " " + nxt.ch)} →</a>` : `<span class="hs-note">Next up: ${esc(b.next || "the next chapter")}, tomorrow morning.</span>`}</p>
<p class="hs-note">More: <a href="/daily-bible/">All Daily Bible readings</a> · <a href="/churches/">Find a church in the 254</a></p>
</div></section>`;
}
function bibleHub() {
  const B = FA.bible.slice().reverse(), t = B[0];
  return `<div class="page-hero bb-hero"><div class="wrap"><span class="kicker">Faith · Every morning</span><h1>Daily <span>Bible</span></h1><p>One chapter a day, starting at Genesis 1 and reading straight through. Each day: the full chapter (King James Version), what it means in plain words, and a short prayer.</p></div></div>
<section class="block"><div class="wrap narrow">
${t ? `<div class="bb-today"><span class="kicker">Today · ${esc(gDate(t.date))}</span><h2><a href="${bibleUrl(t)}">${esc(t.title)}</a></h2><p>${esc(t.sum)}</p><p class="gf-act"><a class="btn" href="${bibleUrl(t)}">Read today's chapter →</a> <a class="btn ghost" href="${bibleUrl(t)}#prayer">Today's prayer</a></p></div>` : ""}
<h2 class="list-head" id="all">All <span>readings</span></h2>
<div class="gf-events">${B.map(b => `<div class="gf-ev"><span class="gf-when">${esc(gDate(b.date))}</span><h3><a href="${bibleUrl(b)}">${esc(b.title)}</a></h3><p>${esc(b.sum)}</p></div>`).join("")}</div>
<div class="explainer"><h3>How it works</h3><ul><li><b>One chapter a day.</b> We started with Genesis 1 on November 22, 2026, and go in order through the whole Bible.</li><li><b>The text</b> is the King James Version, which is in the public domain.</li><li><b>The "what it means" notes</b> are written for everyone, whatever church you attend, and stick to what's widely shared across Christian traditions. Your pastor or priest is the best guide for deeper questions.</li><li><b>Looking for a church?</b> <a href="/churches/">Find one in the 254</a>.</li></ul></div>
${guideExtras("daily-bible")}
</div></section>`;
}
const CHURCH_PROMO = `<a class="bld-promo" href="/churches/"><b>Churches in the 254</b><span>Service times, maps, nursery, church schools and Spanish services. Plus the Daily Bible. →</span></a>`;
const JB_KW = /\bhir(e|es|ing)\b|\bjobs?\b|positions|workforce|employ/i;
function jobsPage() {
  const E = LC.employers, kinds = [...new Set(E.map(x => x.kind))], cities = [...new Set(E.map(x => x.city))];
  const news = ALL.filter(s => ["business", "growth", "markets", "real-estate"].includes(s.cat) && JB_KW.test(s.title + " " + s.dek + " " + (s.body || []).join(" "))).slice(0, 8);
  const card = x => `<article class="cm-card" data-n="${esc(x.n)}" data-city="${esc(x.city)}" data-type="${esc(x.kind)}" data-feat="" data-q="${esc((x.n + " " + x.city + " " + x.kind + " " + x.d).toLowerCase())}"><div class="cm-top"><span class="cm-st lc-${cmSlug(x.kind)}">${esc(x.kind)}</span><span class="cm-type">${esc(x.city)}</span></div><h3>${esc(x.n)}</h3><p class="cm-d">${esc(x.d)}</p><p class="gf-act"><a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">Official jobs site ↗</a></p></article>`;
  return `<div class="page-hero lc-hero-jobs"><div class="wrap"><span class="kicker">Business · Careers</span><h1>Jobs <span>&amp; Who's Hiring</span></h1><p>Where to find jobs in Killeen, Temple, Belton, Harker Heights, Copperas Cove and Waco: the biggest employers' official hiring pages, free job-search help, and hiring news from our reporting.</p></div></div>
<section class="block"><div class="wrap">
${LC_SP("Jobs in the 254", "Put your openings in front of 254 job seekers.", "Jobs page presenting sponsor")}
${news.length ? `<h2 class="list-head" id="hiring-news">Hiring <span>in the news</span></h2><div class="gf-events">${news.map(s => `<div class="gf-ev"><span class="gf-when">${esc(s.city || "")}</span><h3><a href="/news/${esc(s.id)}/">${esc(s.title)}</a></h3><p>${esc(s.dek)}</p></div>`).join("")}</div>` : ""}
<h2 class="list-head" id="employers">Major <span>employers</span></h2>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: hospital, teacher, Waco, federal..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All towns</button>${cities.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">All employers</button>${kinds.map(k => `<button class="chip" data-v="${esc(k)}">${esc(k)}</button>`).join("")}</div><div class="tdo-chips" id="cm-feat" hidden><button class="chip on" data-v="all">Any</button></div></div>
<div class="cm-grid">${E.map(card).join("")}</div>
<p class="cm-none" id="cm-none" hidden>Nothing matches.</p>
<h2 class="list-head" id="help">Free <span>job-search help</span></h2>
<div class="gf-events">${LC.help.map(h => `<div class="gf-ev"><h3>${esc(h.n)}</h3><p>${esc(h.d)}</p><p class="hs-note"><a href="${esc(h.url)}" target="_blank" rel="noopener">Visit ↗</a></p></div>`).join("")}</div>
<p class="hs-note">We link only to employers' own hiring pages and public job boards. We don't post individual listings or charge employers to appear here. Hiring in the 254? <a href="/contact/?topic=tip">Tell our newsroom</a>.</p>
${guideExtras("jobs")}
</div></section>`;
}
const LOCAL_PROMO = `<a class="bld-promo" href="/dog-parks/"><b>Dog Parks in the 254</b><span>Off-leash parks with small-dog areas, hours and rules. →</span></a><a class="bld-promo" href="/swimming/"><b>Pools &amp; Swimming Spots</b><span>Indoor pools open year-round, water parks and lake beaches. →</span></a>`;
const SCHOOL_PROMO = `<a class="bld-promo" href="/school-calendars/"><b>2026-27 School Calendars</b><span>Winter break, spring break and the last day for every 254 district. →</span></a>`;
const JOBS_PROMO = `<a class="bld-promo" href="/jobs/"><b>Jobs &amp; Who's Hiring in the 254</b><span>Major employers' hiring pages and free job-search help. →</span></a>`;
// ---------- Guide pages: freshness, FAQ (AEO) and page schema (GEO) ----------
const gDate = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const gList = a => { a = [...new Set(a)]; return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + (a.length > 2 ? "," : "") + " and " + a[a.length - 1]; };
const gByCity = (items, name = x => x.n) => [...new Set(items.map(x => x.city))].map(c => `${c}: ${gList(items.filter(x => x.city === c).map(name))}`).join(". ");
// ---------- Local government guide ("Who runs the 254") ----------
const gvb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/gov.js"), "utf8"), gvb); } catch (e) { dataErr("gov.js", e); }
const GV = gvb.window.GOV || { updated: "2026-11-22", places: [] };
const gvE = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const gvA = (u, t) => u ? `<a href="${gvE(u)}" target="_blank" rel="noopener">${t} ↗</a>` : "";
const gvCard = p => `<article class="cm-card gv-card" id="${gvE(p.id)}">
<div class="cm-top"><span class="cm-st">${p.kind === "county" ? "County" : "City"}</span><span class="cm-type">${gvE(p.kind === "county" ? "County seat: " + p.seat : p.county + " County")}</span></div>
<h3>${gvE(p.name)}</h3><p class="cm-where">${gvE(p.form)}</p>
<ul class="tr-info"><li><b>${gvE(p.head[0])}:</b> ${gvE(p.head[1])}</li>${p.members.map(m => `<li><b>${gvE(m[0])}:</b> ${gvE(m[1])}${m[2] ? ` <small>(${gvE(m[2])})</small>` : ""}</li>`).join("")}${p.staff.map(s => `<li><b>${gvE(s[0])}:</b> ${gvE(s[1])}</li>`).join("")}</ul>
<ul class="tr-info"><li>🗓️ <b>Meets:</b> ${gvE(p.meets)}</li><li>📍 <b>Where:</b> ${gvE(p.where)}</li><li>🎤 <b>Public comment:</b> ${gvE(p.comment)}</li>${p.election ? `<li>🗳️ <b>Next election:</b> ${gvE(p.election)}</li>` : ""}</ul>
${p.notes ? `<p class="hs-note"><b>What's changing:</b> ${gvE(p.notes)}</p>` : ""}
<p class="gf-act">${gvA(p.agendas, "Agendas &amp; minutes")}${gvA(p.watch, "Watch meetings")}${gvA(p.contact, p.kind === "county" ? "Contact the county" : "Contact the council")}${gvA(p.elections, "Elections office")}${p.edc ? gvA(p.edc[1], gvE(p.edc[0])) : ""}</p>
<p class="cm-src">Sources: ${p.src.map(s => `<a href="${gvE(s[1])}" target="_blank" rel="noopener">${gvE(s[0])}</a>`).join(" · ")}. As of ${gDate(p.asOf)}.</p></article>`;
function govPage() {
  const cities = GV.places.filter(p => p.kind === "city"), counties = GV.places.filter(p => p.kind === "county");
  const news = ALL.filter(s => s.cat === "government").slice(0, 6);
  return `<div class="page-hero"><div class="wrap"><div class="tr-find pk-find gv-pick"><span>Pick your city:</span><div class="tdo-chips">${cities.map(p => `<a class="chip" href="#${gvE(p.id)}" data-gv="${gvE(p.id)}">${gvE(p.seat)}</a>`).join("")}</div></div><div class="tr-find pk-find gv-pick"><span>Pick your county:</span><div class="tdo-chips">${counties.map(p => `<a class="chip" href="#${gvE(p.id)}" data-gv="${gvE(p.id)}">${gvE(p.name)}</a>`).join("")}<a class="chip" href="#cities" data-gv="all">Show all</a></div></div><span class="kicker">Government · We the People</span><h1>Who Runs <span>the 254</span></h1><p>Mayors, city councils, county judges and commissioners for Temple, Killeen, Waco, Belton, Harker Heights, Copperas Cove and Bell, McLennan, Coryell and Lampasas counties. When they meet, how to watch, how to speak up, and what's changing after the 2026 elections.</p></div></div>
<section class="block"><div class="wrap">
<p class="hs-note">Every name and meeting detail comes from the city's or county's own website, linked on each card. This guide is nonpartisan: no ratings, no party labels. See something out of date? <a href="/contact/?topic=tip">Tell us</a>.</p>
<h2 class="list-head" id="cities">City <span>councils</span></h2>
<div class="cm-grid">${cities.map(gvCard).join("")}</div>
<h2 class="list-head" id="counties">County <span>commissioners courts</span></h2>
<div class="cm-grid">${counties.map(gvCard).join("")}</div>
<div class="explainer"><h3>How to make your voice heard</h3><ul><li><b>Read the agenda first.</b> Texas law requires cities and counties to post agendas at least 72 hours before a meeting, so you can see what's coming up.</li><li><b>Sign up to speak.</b> Each card shows that city's or county's public comment rules. Most give speakers about 3 to 5 minutes.</li><li><b>Can't make it?</b> Most councils stream or post video, and minutes are posted after they're approved.</li><li><b>Want records?</b> Anyone can ask for government records under the Texas Public Information Act. Each city and county has a public information request page.</li></ul></div>
${news.length ? `<h2 class="list-head">Latest <span>government news</span></h2><ul class="gv-news">${news.map(s => `<li><a href="${s.url}">${gvE(s.title)}</a> <small>${gvE(s.city || "")} · ${gDate(s.date)}</small></li>`).join("")}</ul><p class="hs-note"><a href="/government/">All government news →</a></p>` : ""}
${guideExtras("local-government")}
<script>(function(){var cards=document.querySelectorAll(".gv-card"),heads=document.querySelectorAll("#cities,#counties");function show(id){cards.forEach(function(c){c.hidden=id!=="all"&&c.id!==id;});heads.forEach(function(h){var g=h.nextElementSibling;h.hidden=id!=="all"&&!(g&&g.querySelector("#"+CSS.escape(id)));if(g)g.hidden=h.hidden;});document.querySelectorAll("[data-gv]").forEach(function(a){a.classList.toggle("on",a.dataset.gv===id);});}document.querySelectorAll("[data-gv]").forEach(function(a){a.addEventListener("click",function(){show(this.dataset.gv);});});var h=location.hash.slice(1);if(h&&document.getElementById(h)&&document.getElementById(h).classList.contains("gv-card"))show(h);})();</script>
</div></section>`;
}
const GOV_PROMO = `<a class="bld-promo" href="/local-government/"><b>Who Runs the 254</b><span>Mayors, councils, county judges and commissioners, with meeting times, how to watch and how to speak up. →</span></a>`;
const GUIDES = {
  "local-government": { url: "/local-government/", name: "Who Runs the 254: Local Government Guide", date: () => GV.updated, towns: () => GV.places.map(x => x.seat),
    faq: () => { const f = id => GV.places.find(p => p.id === id) || { head: ["", ""], meets: "", members: [] }; return [
      ["Who is the mayor of Killeen, Temple, Waco and Belton?", `As of ${gDate(GV.updated)}: Killeen, ${f("killeen").head[1]}; Temple, ${f("temple").head[1]}; Waco, ${f("waco").head[1]}; Belton, ${f("belton").head[1]}; Harker Heights, ${f("harker-heights").head[1]}; Copperas Cove, ${f("copperas-cove").head[1]}.`],
      ["When does the Killeen City Council meet?", `${f("killeen").meets}, at ${f("killeen").where}.`],
      ["When does the Temple City Council meet?", `${f("temple").meets}, at ${f("temple").where}.`],
      ["When does the Waco City Council meet?", `${f("waco").meets}, at ${f("waco").where}.`],
      ["Who is the Bell County judge?", `${f("bell-county").head[1]} is the Bell County judge. The Commissioners Court meets ${f("bell-county").meets.toLowerCase()}.`],
      ["Who is the McLennan County judge?", `${f("mclennan-county").head[1]} is the McLennan County judge. ${f("mclennan-county").notes}`],
      ["How do I speak at a city council meeting in the 254?", `Each city has its own sign-up rules. In Killeen: ${f("killeen").comment} In Waco: ${f("waco").comment} Our guide lists the rules for every city and county.`]]; } },
  "trails": { url: "/trails/", name: "Trails & Hiking in the 254", date: () => TR.updated || "2026-11-20", towns: () => TR.trails.map(x => x.city),
    faq: () => [
      ["What are the best hiking trails in Central Texas?", `Our guide covers ${TR.trails.length} trails in the 254. ${gByCity(TR.trails)}.`],
      ["What is the hardest hike near Waco or Killeen?", `The trails we rate Hard are ${gList(TR.trails.filter(x => x.diff === "Hard").map(x => x.n + " in " + x.city))}. They are the most demanding trails in our guide.`],
      ["What are easy, family-friendly trails in Temple, Belton and Killeen?", `Easy picks include ${gList(TR.trails.filter(x => x.diff === "Easy" && ["Temple", "Belton", "Killeen"].includes(x.city)).map(x => x.n + " (" + x.city + ")"))}. Most are paved hike-and-bike trails.`],
      ["Do I need a pass to hike Mother Neff State Park?", `Mother Neff charges $2 a day per person 13 and older. A day pass bought ahead guarantees entry on busy days, and the Texas State Parks Pass covers entry at every state park for a year.`],
      ["When is it too hot to hike in Central Texas?", `In summer, hike early in the morning, carry more water than you think you need, and turn back if you feel dizzy or sick. Our trails page has a daily heat check from the National Weather Service forecast.`]] },
  "golf": { url: "/golf/", name: "Golf in the 254", date: () => GF.updated || "2026-11-20", towns: () => GF.places.map(x => x.city),
    faq: () => [
      ["What golf courses are in Central Texas?", `Our guide covers ${GF.places.filter(x => x.type !== "Indoor golf").length} courses. ${gByCity(GF.places.filter(x => x.type !== "Indoor golf"))}.`],
      ["Which public golf courses are in Temple, Killeen and Waco?", `Public options (city-owned or daily fee) include ${gList(GF.places.filter(x => ["Municipal", "Daily fee"].includes(x.type)).map(x => x.n + " (" + x.city + ")"))}.`],
      ["Where can I play indoor golf or use a golf simulator in the 254?", `${gList(GF.places.filter(x => x.type === "Indoor golf").map(x => x.n + " in " + x.city))} have simulator bays.`],
      ["Which golf clubs in the 254 are private?", `${gList(GF.places.filter(x => x.type === "Private").map(x => x.n + " (" + x.city + ")"))} are private clubs. Ask the club about guest play.`]] },
  "sip-the-254": { url: "/sip-the-254/", name: "Sip the 254", date: () => WN.updated || "2026-11-20", towns: () => WN.places.map(x => x.city),
    faq: () => { const w = WN.places.filter(x => ["Winery", "Tasting room", "Meadery"].includes(x.type)); return [
      ["Where are the wineries near Temple, Salado and Waco?", `Our guide lists ${w.length} wineries, tasting rooms and meaderies. ${gByCity(w)}.`],
      ["Where are the wine bars in Waco, Temple and Killeen?", `Wine bars in our guide: ${gList(WN.places.filter(x => x.type === "Wine bar").map(x => x.n + " (" + x.city + ")"))}.`],
      ["Is there a meadery in Central Texas?", WN.places.some(x => x.type === "Meadery") ? `Yes: ${gList(WN.places.filter(x => x.type === "Meadery").map(x => x.n + " in " + x.city))}.` : `Not in our guide yet.`],
      ["Which 254 restaurants are featured in Sip the 254?", `${gList(WN.places.filter(x => x.type === "Restaurant").map(x => x.n + " (" + x.city + ")"))}.`]]; } },
  "christmas-lights": { url: "/christmas-lights/", name: "Christmas Lights & Holiday Events in the 254", date: () => HL.updated, towns: () => HL.displays.map(x => x.city).concat(hlEvents().map(e => e.city)),
    faq: () => { const E = hlEvents(), par = E.filter(e => hlKind(e.t) === "Parade"); return [
      ["Where can I see Christmas lights in Central Texas?", `Light displays and festivals in our guide: ${gList(HL.displays.map(x => x.n + " (" + x.city + ")"))}. Each card shows the 2026 dates or, if they aren't posted yet, last year's schedule.`],
      ["What drive-thru Christmas lights are near Killeen, Temple and Waco?", `Drive-thru displays: ${gList(HL.displays.filter(x => x.feats.includes("drive")).map(x => x.n + " in " + x.city))}.`],
      ["Are there free Christmas light displays in the 254?", `Free options include ${gList(HL.displays.filter(x => x.feats.includes("free")).map(x => x.n))}.`],
      ...(par.length ? [["When are the Christmas parades in Temple, Belton and Salado?", par.map(e => `${e.t}: ${hlDate(e.s)}${e.time ? ", " + e.time : ""}`).join(". ") + "."]] : []),
      ["Is Nature in Lights at Fort Hood open to the public?", `Yes. Fort Hood MWR lists Nature in Lights at the Belton Lake Outdoor Recreation Area as open to all, not just military families. ${(n => n && n.confirmed ? `2026 season: ${n.dates.replace(/^Open now: /, "").replace(/\.$/, "")}. Cost: ${n.cost}. You don't need a military ID or visitor pass for the event.` : "Check the MWR page for 2026 dates and the per-vehicle price.")(HL.displays.find(x => x.id === "nature-in-lights"))}`]]; } },
  "visit-waco": { url: "/visit-waco/", name: "Visit Waco", date: () => VW.updated, towns: () => ["Waco"],
    faq: () => { const g = id => VW.places.find(x => x.id === id) || {}; return [
      ["What are the best things to do in Waco, Texas?", `Top picks: ${gList(VW.places.map(x => x.n))}.`],
      ["What are free things to do in Waco?", `Free: ${gList(VW.places.filter(x => x.feats.includes("free")).map(x => x.n))}, plus the grounds and trails at Waco Mammoth (the fossil tour costs extra).`],
      ["What are the Magnolia Silos hours?", `${g("magnolia-silos").hours || "See Magnolia's site"}. It's free to visit; check Magnolia's site for parking.`],
      ["How much does the Waco Mammoth tour cost?", `${g("waco-mammoth").cost || "See the park's site"}. National Park passes don't cover the tour.`],
      ["Where should I stay in Waco?", `Waco hotels in our guide: ${gList(LD.hotels.filter(x => x.city === "Waco").map(x => x.n + " (" + x.tier + ")"))}.`]]; } },
  "moving-to-fort-hood": { url: "/moving-to-fort-hood/", name: "Moving to Fort Hood", date: () => "2026-11-22", towns: () => ["Fort Hood", "Killeen", "Harker Heights", "Copperas Cove", "Nolanville", "Belton", "Temple"],
    faq: () => [
      ["Is there a printable Fort Hood newcomer checklist?", "Yes. 254 Texas Insider offers a free 3-page PDF checklist for your first 90 days (passes, firearms registration, housing deadlines, schools, child care and car registration) when you subscribe to our free weekly newsletter on this page."],
      ["Is Fort Cavazos now called Fort Hood?", `Yes. The post was redesignated Fort Hood in 2025. The name now honors World War I hero Col. Robert B. Hood. It had been renamed Fort Cavazos in 2023.`],
      ["How do I get a visitor pass for Fort Hood?", `Visitors 18 and older without a DoD ID need an installation pass from the Marvin Leath Visitors Welcome Center off I-14 at T.J. Mills Blvd., open 5 a.m. to 9 p.m. daily. You can apply online first at pass.aie.army.mil. Bring a REAL ID or another accepted ID.`],
      ["Where do Fort Hood families live off post?", `Most live in Killeen, Harker Heights or Copperas Cove, a short drive from the gates. Nolanville, Belton and Temple are also popular.`],
      ["What school district serves Fort Hood?", `Killeen ISD runs all the public schools on post; there are no DoD schools on Fort Hood. Off post, your address decides the district.`],
      ["How long do I have to register my car after moving to Texas?", `New residents have 30 days to register a vehicle and 90 days to get a Texas driver license. Active-duty service members have special rules, so check the TxDMV military page first.`]] },
  "right-now": { url: "/right-now/", name: "Right Now in the 254", date: () => new Date().toISOString().slice(0, 10), towns: () => ["Temple", "Belton", "Killeen", "Harker Heights", "Copperas Cove", "Waco"],
    faq: () => [
      ["Is there a burn ban in Bell County or McLennan County?", `Burn bans are set by each county and change with the weather. The Texas A&M Forest Service map, updated daily, shows which counties have a ban right now. The link is on this page.`],
      ["How do I report a power outage in Killeen, Temple or Waco?", `For Oncor customers: text OUT to 66267, call 888-313-4747, or use the Oncor outage map. Co-op customers should call their co-op's outage line.`],
      ["How do I find out if my school is closed for weather?", `Districts post closings on their websites and social pages and send texts and emails to parents. This page links each district's site.`],
      ["How full is Belton Lake right now?", `The Texas Water Development Board's Water Data for Texas posts current levels and percent full for Belton Lake, Stillhouse Hollow and Lake Waco. The links are on this page.`],
      ["Are there any weather warnings in Central Texas right now?", `This page checks the National Weather Service for active alerts in Temple, Belton, Killeen, Copperas Cove and Waco every time it loads.`]] },
  "dog-parks": { url: "/dog-parks/", name: "Dog Parks in the 254", date: () => LC.updated, towns: () => LC.dogparks.map(x => x.city),
    faq: () => [
      ["Where are the dog parks in Killeen, Temple and Harker Heights?", LC.dogparks.map(x => `${x.n} (${x.city}): ${x.where}`).join(". ") + "."],
      ["Which dog parks have a separate area for small dogs?", `${gList(LC.dogparks.filter(x => x.feats.includes("small")).map(x => x.n + " in " + x.city))}. Mickey's Dog Park in Killeen uses a 30-pound cutoff.`],
      ["Is there a dog park in Waco?", "Not a public one right now. The HOT Dog Park on Steinbeck Bend Road closed in September 2024, and the city hasn't opened a replacement yet."],
      ["Are 254 dog parks free?", "Yes. All the public dog parks in our guide are free. Most require current vaccinations, and Killeen also requires dogs to be spayed or neutered."]] },
  "swimming": { url: "/swimming/", name: "Pools & Swimming Spots in the 254", date: () => LC.updated, towns: () => ["Temple", "Killeen", "Harker Heights", "Copperas Cove", "Belton", "Waco"],
    faq: () => [
      ["Are there indoor pools open year-round near Temple and Waco?", `Yes: ${gList(LC.swim.filter(x => x.feats.includes("indoor")).map(x => x.n + " (" + x.city + ")"))}.`],
      ["When do the city pools in Killeen and Temple open?", "Outdoor city pools and water parks, including Lions Junction in Temple and the Killeen Family Aquatic Center, open around Memorial Day weekend and run through summer."],
      ["Where can you swim at Belton Lake and Stillhouse Hollow?", `At designated Corps of Engineers swim beaches: ${gList(LC.swim.filter(x => x.feats.includes("beach") && /Belton|Stillhouse/.test(x.city)).map(x => x.n))}. Temple's Lake Park and Westcliff beaches reopen March 1, 2027.`],
      ["How much does it cost to swim at Lake Waco?", "Twin Bridges Park charges $5 per vehicle for swimming, per the Corps of Engineers fee schedule."]] },
  "school-calendars": { url: "/school-calendars/", name: "2026-27 School Calendars for the 254", date: () => LC.updated, towns: () => ["Killeen", "Temple", "Belton", "Copperas Cove", "Salado", "Waco", "Woodway"],
    faq: () => [
      ["When is winter break for Killeen, Temple and Belton schools?", LC.schools.filter(x => /Killeen|Temple|Belton/.test(x.n)).map(x => `${x.n}: ${x.winter}, students back ${x.back}`).join(". ") + "."],
      ["When is spring break 2027 in Central Texas?", `Most Bell County districts (Killeen, Temple, Belton, Copperas Cove, Salado) take spring break March 15-19, 2027. Waco ISD and Midway ISD take it March 8-12.`],
      ["When is the last day of school in 2027?", LC.schools.map(x => `${x.n}: ${x.last}`).join(". ") + "."],
      ["When is Thanksgiving break 2026?", "Every district in our guide is off the full week of Nov. 23-27, 2026."]] },
  "churches": { url: "/churches/", name: "Churches in the 254", date: () => FA.updated, towns: () => FA.churches.map(x => x.city),
    faq: () => { const C = FA.churches, by = d => C.filter(x => x.denom === d).map(x => x.n + " (" + x.city + ")"); return [
      ["What time are Sunday services at churches in Temple, Belton and Killeen?", `Times vary by church. A few examples from our guide: ${C.filter(x => ["Temple", "Belton", "Killeen"].includes(x.city)).slice(0, 4).map(x => x.n + ": " + x.times[0]).join("; ")}. Each card lists every service time from the church's own site.`],
      ["Where are Catholic Mass times in Temple, Belton, Harker Heights and Copperas Cove?", `Catholic parishes in our guide: ${gList(by("Catholic"))}. Each card lists Saturday vigil and Sunday Masses.`],
      ["Which churches in the 254 have a nursery or kids' program during service?", `Churches whose sites confirm care for kids during service: ${gList(C.filter(x => x.feats.includes("nursery")).map(x => x.n + " (" + x.city + ")"))}. Many others offer it too; call the church to ask.`],
      ["Which 254 churches run a private school?", `Church schools in our guide: ${gList(C.filter(x => x.feats.includes("school")).map(x => x.school.split(",")[0]))}.`],
      ["Are there Spanish or other-language services?", `${gList(C.filter(x => x.feats.includes("spanish") || x.feats.includes("lang")).map(x => x.n + " (" + x.city + (x.langs ? ", " + x.langs : ", Spanish") + ")"))} list services in other languages. Use the filters on our page.`],
      ["How do I add my church?", "Use the free form on our churches page with a link to your church's website or Facebook page. We check the times there and add it. Churches don't pay to be listed."]]; } },
  "daily-bible": { url: "/daily-bible/", name: "Daily Bible: One Chapter a Day", date: () => FA.bible.length ? FA.bible[FA.bible.length - 1].date : FA.updated, towns: () => ["Temple", "Waco", "Killeen", "Belton"],
    faq: () => [
      ["What is the Daily Bible?", "One Bible chapter a day, read in order starting with Genesis 1, with the full King James Version text, a plain-language explanation of what it means and a short prayer."],
      ["Which Bible translation do you use?", "The King James Version (KJV), which is in the public domain in the United States."],
      ["What is today's reading?", FA.bible.length ? `Today's chapter is ${FA.bible[FA.bible.length - 1].title}.` : "Check back tomorrow morning."],
      ["Who writes the explanations and prayers?", "The 254 Texas Insider team writes them for readers of any church, sticking to what's widely shared across Christian traditions."]] },
  "jobs": { url: "/jobs/", name: "Jobs & Who's Hiring in the 254", date: () => LC.updated, towns: () => ["Killeen", "Temple", "Belton", "Harker Heights", "Copperas Cove", "Waco"],
    faq: () => [
      ["Who are the biggest employers in Killeen and Temple?", `Major employers include ${gList(LC.employers.slice(0, 8).map(x => x.n))}, plus the school districts, colleges and cities. Each links to its official jobs site in our guide.`],
      ["How do I find civilian jobs at Fort Hood?", "Civilian Army jobs on post are posted on USAJobs.gov. Search for Fort Hood, Texas."],
      ["Where can I get free help finding a job in Bell County or Waco?", "Workforce Solutions of Central Texas serves Bell, Coryell and nearby counties, and Workforce Solutions for the Heart of Texas serves McLennan County. Both offer free job search help and training."]] },
  "youth-sports": { url: "/youth-sports/", name: "Youth Sports in the 254", date: () => "2026-11-20", towns: () => YS.places.map(x => x.city),
    faq: () => { const p = YS.places.find(x => /parsons/i.test(x.n)); return [
      ["Where are the youth sports complexes in Central Texas?", `Our guide lists ${YS.places.length} complexes. ${gByCity(YS.places)}.`],
      ["Where are weekend softball and baseball tournaments held in the 254?", `Tournament complexes include ${gList(YS.places.filter(x => x.kind === "Tournament complex").map(x => x.n + " in " + x.city))}. City complexes in ${gList(YS.places.filter(x => x.kind === "City complex").map(x => x.city))} also host league games and tournaments.`],
      ...(p ? [["Where is Parsons Sports Ranch and what does admission cost?", `${p.n} is at ${p.where}. ${p.rules}`]] : []),
      ["When do youth league sign-ups open in Temple, Killeen, Belton and Waco?", `Spring baseball, softball and tee ball sign-ups usually open in winter, and city leagues fill up. Leagues are run by ${gList(YS.leagues.map(l => l.n))}; our page links each one.`],
      ["Can I bring a cooler to a youth tournament?", `Often not. Many complexes ban coolers and outside food, and turf fields often ban metal cleats. Check the complex's rules on its card before game day.`]]; } },
  "parks": { url: "/parks/", name: "Parks & Splash Pads in the 254", date: () => "2026-11-21", towns: () => PK.parks.map(x => x.city),
    faq: () => { const sp = PK.parks.filter(x => x.splash); return [
      ["Where are the free splash pads in Temple, Belton, Killeen and Waco?", `Our guide lists ${sp.length} free splash pads. ${gByCity(sp)}.`],
      ["When are splash pads open in Central Texas?", `Most 254 splash pads run from May or Memorial Day into September or early October and are turned off the rest of the year. Each card lists that park's season and hours.`],
      ["Which splash pad has shade?", PK.parks.some(x => x.splash && x.covered) ? `${gList(PK.parks.filter(x => x.splash && x.covered).map(x => x.n + " in " + x.city))} has shade structures confirmed by the city. Most other cities don't say, so we mark them "Not confirmed."` : `No city has confirmed shade at its splash pads yet.`],
      ["Is there an accessible playground in the 254?", `Yes. Accessible playgrounds in our guide: ${gList(PK.parks.filter(x => x.access).map(x => x.n + " (" + x.city + ")"))}.`],
      ["Where can I rent a park pavilion for a kid's birthday party?", `${gList(PK.parks.filter(x => x.rent).map(x => x.n + " in " + x.city))} have pavilions you can reserve through the city. The rental link is on each park's card.`]]; } },
  "holiday-hours": { url: "/holiday-hours/", name: "Holiday Hours in the 254", date: () => HP.updated, towns: () => ["Temple", "Killeen", "Belton", "Harker Heights", "Copperas Cove", "Waco"],
    faq: () => { const f = id => (HP.hours.find(x => x.id === id) || {}); return [
      ["Is trash picked up on " + HP.holiday.name + " in Temple?", f("temple").trash || "Not posted."],
      ["Is trash picked up on " + HP.holiday.name + " in Killeen?", f("killeen").trash || "Not posted."],
      ["Is trash picked up on " + HP.holiday.name + " in Waco?", f("waco").trash || "Not posted."],
      ["Is H-E-B open on " + HP.holiday.name + "?", f("heb").offices || "Not posted."],
      ["Is the post office open on " + HP.holiday.name + "?", f("usps").offices || "Not posted."]]; } },
  "city-services": { url: "/city-services/", name: "City Services in the 254", date: () => SV.updated, towns: () => SV.cities.map(x => x.n),
    faq: () => { const c = id => SV.cities.find(x => x.id === id) || { phones: [] }, ph = (id, rx) => (c(id).phones.find(p => rx.test(p[0])) || [])[1]; return [
      ["What is the Temple police non-emergency number?", ph("temple", /Police/) ? `Call ${ph("temple", /Police/)}. For emergencies, call 911.` : "See the Temple card."],
      ["What is the Killeen police non-emergency number?", ph("killeen", /Police/) ? `Call ${ph("killeen", /Police/)}. For emergencies, call 911.` : "See the Killeen card."],
      ["What is the Waco police non-emergency number?", ph("waco", /Police/) ? `Call ${ph("waco", /Police/)}. For emergencies, call 911.` : "See the Waco card."],
      ["Who do I call for a power outage in Central Texas?", "Most of the 254 is on Oncor lines: call 888-313-4747 or report it at oncor.com/outages. Lampasas runs its own electric utility (512-556-3988)."],
      ["Where do I register my car in Bell County?", "At the Bell County Tax Assessor-Collector, main office 550 E. 2nd Ave., Belton (254-933-5318). You can also renew at H-E-B stores in Belton, Killeen and Temple."]]; } },
  "food-help": { url: "/food-help/", name: "Free Meals & Food Help in the 254", date: () => HP.updated, towns: () => HP.pantries.map(x => x.city),
    faq: () => [
      ["Where can I get a free Thanksgiving or Christmas meal in the 254?", HP.meals.length ? `Free holiday meals in our guide: ${gList(HP.meals.map(x => x.n + " (" + x.when + ")"))}.` : "We list free holiday meals as organizers announce them."],
      ["Where are food pantries in Temple and Belton?", gList(HP.pantries.filter(x => /Temple|Belton/.test(x.city)).map(x => x.n + " in " + x.city)) + ". Hours are on each card."],
      ["Where are food pantries in Killeen and Copperas Cove?", gList(HP.pantries.filter(x => /Killeen|Copperas Cove/.test(x.city)).map(x => x.n + " in " + x.city)) + "."],
      ["Where can I get a free hot meal in Waco?", "The Salvation Army Waco Community Kitchen at 300 Webster Ave. serves free meals daily, including dinner every night at 5:30 p.m."],
      ["How do I find more food help near me?", "Call 2-1-1 or use the Central Texas Food Bank's Find Food Now tool to search by ZIP code. For SNAP application help, call 855-366-3401."]] },
  "arts": { url: "/arts/", name: "Theater & Live Music in the 254", date: () => AR.updated, towns: () => AR.places.map(x => x.city),
    faq: () => { const P = AR.places, k = n => P.filter(x => x.kind === n), short = x => x.n.replace(/ \(.*\)$/, ""); return [
      ["Where can I see a play in Temple, Killeen, Belton or Waco?", `Community theaters in our guide: ${gList(k("Theater").map(x => short(x) + " (" + x.city + ")"))}. College stages at ${gList(k("College & University").map(short))} also put on public plays, musicals and concerts.`],
      ["Where is live music in the 254?", `Regular live music venues include ${gList(k("Live Music").map(x => x.n + " in " + x.city))}. Big concerts play ${gList(k("Concert Hall & Arena").map(x => short(x) + " in " + x.city))}.`],
      ["Are there free concerts in Central Texas?", `Yes. Free concert series in our guide: ${gList(k("Free Concert Series").map(x => x.n + " (" + x.city + ")"))}. Most run in spring, summer and early fall.`],
      ["Is there a symphony in Waco or Temple?", `The Waco Symphony Orchestra plays a classical and pops season at Waco Hall, and ${gList(k("Symphony & Dance").filter(x => !/Symphony/.test(x.n)).map(x => x.n))} also perform in Waco. In Temple, the Cultural Activities Center hosts concerts and The Nutcracker each December.`],
      ["Where can kids take theater or music classes in the 254?", `Programs in our guide: ${gList(k("Classes").map(x => x.n + " (" + x.city + ")"))}. Several community theaters also cast kids in youth shows.`]]; } },
  "stay": { url: "/stay/", name: "Where to Stay in the 254", date: () => "2026-11-21", towns: () => LD.hotels.map(x => x.city),
    faq: () => [
      ["What are the best upscale or boutique hotels in Waco and Salado?", `Upscale and boutique stays in our guide: ${gList(LD.hotels.filter(x => x.tier === "Upscale & boutique").map(x => x.n + " (" + x.city + ")"))}.`],
      ["What are budget-friendly hotels in Killeen and Waco?", `Budget-friendly picks: ${gList(LD.hotels.filter(x => x.tier === "Budget-friendly").map(x => x.n + " (" + x.city + ")"))}.`],
      ["Where should I stay near Fort Hood?", `Killeen and Harker Heights are closest. Options in our guide: ${gList(LD.hotels.filter(x => ["Killeen", "Harker Heights"].includes(x.city)).map(x => x.n))}. Many chain hotels offer military and government rates, so ask the hotel.`],
      ["Where should I stay for a hospital visit in Temple?", `The Hilton Garden Inn Temple Medical Center is across from Baylor Scott &amp; White Medical Center. Other Temple options: ${gList(LD.hotels.filter(x => x.city === "Temple" && !/Garden/.test(x.n)).map(x => x.n))}.`],
      ["Are the booking links affiliate links?", `No. Every "Book" button goes to the hotel's or brand's own site, and no hotel paid to be listed.`]] },
  "child-care": { url: "/child-care/", name: "Child Care & Daycare in the 254", date: () => DC.updated, towns: () => DC.centers.map(x => x.city),
    faq: () => { const C = DC.centers, n = c => C.filter(x => x.city === c).length; return [
      ["How many licensed daycare centers are in Temple, Killeen, Belton and Waco?", `As of ${gDate(DC.updated)}, the state lists ${C.length} licensed child care centers in our area: Killeen ${n("Killeen")}, Waco ${n("Waco")}, Temple ${n("Temple")}, Copperas Cove ${n("Copperas Cove")}, Harker Heights ${n("Harker Heights")} and Belton ${n("Belton")}, plus nearby towns. ${C.filter(x => x.f.includes("infant")).length} are licensed for infants.`],
      ["How do I check a daycare's inspection record in Texas?", `Every center on our page links to its record on the state's Search Texas Child Care site, run by Texas Health and Human Services. It shows inspections, any violations and the center's permit details.`],
      ["How do I get help paying for child care in Central Texas?", `The Texas Workforce Commission's Child Care Services program gives scholarships to eligible families with children under 13 so parents can work, look for work or go to school. Apply online through a Parent Central account. ${C.filter(x => x.f.includes("subsidy")).length} centers on our list accept these scholarships.`],
      ["Who qualifies for free pre-K in Texas?", `Free public pre-K is for eligible 4-year-olds, and 3-year-olds where the district has a program. Children qualify if they're learning English, meet income rules, are experiencing homelessness, have been in foster care, or have a parent who is active-duty military or was injured or killed on active duty.`],
      ["How do military families get child care at Fort Hood?", `Request on-post child development centers, family child care and school-age care through MilitaryChildCare.com. When on-post care isn't available, the Military Child Care in Your Neighborhood program can help pay for an approved off-post provider.`],
      ["Which daycares in the 254 offer night care?", `${C.filter(x => x.f.includes("night")).length} licensed centers list night care with the state. Use the "Night care" filter on our page to see them by town.`]]; } }
};
const guideExtras = k => { const g = GUIDES[k]; return `${faqHtml("Common <span>questions</span>", g.faq())}<p class="hs-note">Last updated ${esc(gDate(g.date()))}. Sources are linked on each card.</p>`; };
const guideLd = k => { const g = GUIDES[k], towns = [...new Set(g.towns())];
  return [faqLd(g.faq()), { "@context": "https://schema.org", "@type": "CollectionPage", "@id": SITE + g.url + "#page", url: SITE + g.url, name: g.name, inLanguage: "en-US", dateModified: g.date(), isPartOf: { "@type": "WebSite", name: NAME, url: SITE }, publisher: { "@type": "NewsMediaOrganization", name: NAME, url: SITE }, about: { "@type": "Place", name: "Central Texas (254 area code)" }, spatialCoverage: towns.map(t => ({ "@type": "City", name: t, containedInPlace: { "@type": "State", name: "Texas" } })) }]; };
// ---------- Breaking banner ----------
const bsb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/breaking.js"), "utf8"), bsb); } catch (e) { dataErr("breaking.js", e); }
const BR = bsb.window.BREAKING || {};
const breakingBar = () => BR.on && BR.text && Date.parse(BR.until) > Date.now() ? `<div class="br-bar" data-until="${esc(BR.until)}"><div class="wrap"><span class="br-tag">${esc(BR.label || "Breaking")}</span>${BR.url ? `<a href="${esc(BR.url)}">${esc(BR.text)} →</a>` : `<span>${esc(BR.text)}</span>`}</div></div>` : "";
// ---------- Navigation groups + Advertise ----------
const NAV_MAIN = ["latest", "business", "growth", "real-estate", "education", "government", "sports", "things-to-do"];
const NAV_GROUPS = [
  ["Business & Growth", [["Coming to the 254", "/coming-to-the-254/"], ["Biggest Projects of 2026", "/biggest-projects-2026/"], ["254 Incentive Tracker", "/incentives/"], ["Development Tracker", "/development-tracker/"], ["The 254 Ledger", "/letters/"], ["Top 254 Companies", "/top-companies/"], ["Largest Employers", "/largest-employers/"], ["Aerospace & Space", "/aerospace/"], ["Jobs & Who's Hiring", "/jobs/"], ["Commercial Projects", "/build/"]]],
  ["Data & Government", [["254 Housing Dashboard", "/real-estate/"], ["Markets & Rates", "/markets/"], ["Who Runs the 254", "/local-government/"], ["We the People", "/we-the-people/"], ["Search", "/search/"]]],
  ["Live", [["Weather & Radar", "/weather/"], ["Right Now: Alerts & Closings", "/right-now/"], ["Traffic", "/traffic/"], ["Holiday Hours", "/holiday-hours/"]]],
  ["Community & Guides", [["Things to Do This Week", "/things-to-do/"], ["Theater & Live Music", "/arts/"], ["Golf in the 254", "/golf/"], ["Trails & Hiking", "/trails/"], ["Parks & Splash Pads", "/parks/"], ["Sip the 254", "/sip-the-254/"], ["Churches", "/churches/"], ["Daily Bible", "/daily-bible/"], ["School Calendars", "/school-calendars/"], ["Youth Sports", "/youth-sports/"], ["Child Care", "/child-care/"], ["Food Help", "/food-help/"], ["City Services", "/city-services/"], ["Moving to Fort Hood", "/moving-to-fort-hood/"], ["Find a Home Pro", "/home-pros/"]]],
  ["About", [["Send a Confidential Tip", "/tips/"], ["Podcast", "/podcast/"], ["Editorial Standards", "/standards/"], ["Advertise", "/advertise/"], ["Contact", "/contact/"]]]
];
const NAV_MORE = NAV_GROUPS.flatMap(g => g[1]);
const AD_SPOTS = [
  ["City Services presenting sponsor", "Your logo and line on the 254's guide to police, fire, water, trash and power numbers. One sponsor at a time.", "New residents and everyone setting up or fixing city service"],
  ["Theater & Live Music presenting sponsor", "Your logo and line on the 254's guide to plays, concerts and live music, seen by everyone planning a night out.", "Date-night couples, families, arts lovers"],
  ["Coming to the 254 presenting sponsor", "Your logo and line on the region's openings and development tracker, plus every project page.", "Business owners, developers, real estate, banks"],
  ["254 Scoreboard presenting sponsor", "Top billing on the Scoreboard, playoff tracker and Sports & Community page all season.", "Parents, grandparents, alumni, fans"],
  ["School page sponsor", "Own a high school's or college's page: scores, schedules and stories for that school.", "Families in one school community"],
  ["City page sponsor", "Your business on a city's news page (Temple, Belton, Killeen, Harker Heights, Copperas Cove, Salado or Waco).", "Residents of one city"],
  ["Weather or Traffic sponsor", "Your name on the 254 Weather Center or 254 Traffic page, checked daily and during every storm.", "Commuters and homeowners"],
  ["254 Home Pros featured pro", "The only featured pro in your trade (AC, plumbing, roofing and more). Homeowner requests go to you.", "Homeowners ready to hire"],
  ["Commercial vendor partner", "Featured on 254 Build & Facilities for your commercial trade, in front of facility managers and developers.", "Facility managers, GCs, developers"],
  ["Golf in the 254 presenting sponsor", "Your course or golf business at the top of the golf guide, tips columns and tournament calendar. One sponsor at a time.", "Golfers, tournament organizers, local businesses"],
  ["Trails & Hiking presenting sponsor", "Your business at the top of the 254's trail guide and \"Best for...\" picks. One sponsor at a time.", "Hikers, families, runners, dog owners"],
  ["Youth Sports in the 254 presenting sponsor", "Your business at the top of the 254's sports complex guide, league sign-ups and weekend game-day forecast. One sponsor at a time.", "Sports parents, coaches, tournament teams"],
  ["Parks & Splash Pads presenting sponsor", "Your business at the top of the 254's guide to splash pads and playgrounds. One sponsor at a time.", "Parents of young kids, grandparents, daycares"],
  ["Dog parks presenting sponsor", "Your business on the 254's dog park guide.", "Dog owners"],
  ["Swimming guide presenting sponsor", "Your business on the 254's pools and swimming guide.", "Families planning swim days"],
  ["School calendars presenting sponsor", "Your business on the page every 254 parent checks for days off.", "Parents of school-age kids"],
  ["Jobs page presenting sponsor", "Your openings in front of 254 job seekers.", "Job seekers and career changers"],
  ["Holiday guide presenting sponsor", "Your business on the 254's Christmas lights and holiday events guide, November through January.", "Families planning holiday nights out"],
  ["Visit Waco presenting sponsor", "Your business in front of visitors planning a Waco trip.", "Out-of-town visitors, Silos and Baylor crowds"],
  ["Moving to Fort Hood presenting sponsor", "Reach military families the week they arrive in Killeen and Harker Heights.", "Incoming soldiers and military families"],
  ["Child Care presenting sponsor", "Your business in front of 254 parents on the child care directory. One sponsor at a time; sponsors don't change the list.", "Parents of babies, toddlers and school-age kids"],
  ["Where to Stay presenting sponsor", "Your hotel, inn or rental at the top of the 254's lodging guide. One sponsor at a time; sponsors don't change the list.", "Visitors, tournament families, military families, wedding guests"],
  ["Churches page presenting sponsor", "Your business on the 254's church directory. One sponsor at a time; sponsors don't change the list.", "Families looking for a church home, newcomers"],
  ["Daily Bible sponsor", "One labeled line on the Daily Bible page, read every morning.", "Daily readers across the 254"],
  ["Newsletter sponsor", "One sponsor line in the weekly Pulse of the 254 email.", "Subscribers who opted in (launching soon)"]
];
const AD_CUT = /Scoreboard|School page|Weather or Traffic|Home Pros|Golf|Trails|Theater|City Services|Youth Sports|Parks|Dog parks|Swimming|School calendars|Holiday guide|Visit Waco|Moving to Fort Hood|Child Care|Where to Stay|Churches|Daily Bible/;
function advertisePage() {
  return `<div class="page-hero"><div class="wrap"><span class="kicker">Advertise</span><h1>Reach the <span>254</span></h1><p>Put your business in front of the people following Central Texas business, growth, schools, sports and weather every day, across Temple, Belton, Killeen, Harker Heights, Copperas Cove, Salado and Waco.</p></div></div>
<section class="block"><div class="wrap">
<div class="cm-stats"><div><b>${ALL.length}+</b><span>local stories</span></div><div><b>${CM.items.length}</b><span>tracked projects</span></div><div><b>${SCHOOLS.length}</b><span>school pages</span></div><div><b>7</b><span>city pages</span></div></div>
<h2 class="list-head">Sponsorship <span>options</span></h2>
<div class="ad-grid">${AD_SPOTS.filter(a => !AD_CUT.test(a[0])).map(a => `<div class="ad-card"><h3>${esc(a[0])}</h3><p>${esc(a[1])}</p><span class="ad-aud">Reaches: ${esc(a[2])}</span><a class="btn" href="#advertise-form" data-adspot="${esc(a[0])}">Ask about this spot</a></div>`).join("")}</div>
<div class="city-grid"><div>
<h2 class="list-head">How it <span>works</span></h2>
<ul class="ad-list"><li><b>One sponsor per spot.</b> No crowded ad walls. Your business is the only one in that place.</li><li><b>Founding rates.</b> Early sponsors lock in founding pricing. Ask us for current rates.</li><li><b>Month-to-month or seasonal.</b> Sports sponsorships can run a full season or a playoff run.</li><li><b>What we need from you:</b> your logo (PNG or SVG), one line of text (about 60 characters) and the web page or phone number you want people to reach.</li><li><b>Audience numbers:</b> we'll share verified traffic numbers with sponsors once our first full month of data is in.</li></ul>
<h2 class="list-head">Our <span>promise</span></h2>
<p>Sponsored spots are always labeled "Sponsor spot." Sponsors never pay for coverage, never see stories before they run, and never change what we report. Read our <a href="/standards/">editorial standards</a>.</p>
</div><aside>
<form class="pros-form" id="advertise-form" name="advertise" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/"><input type="hidden" name="form-name" value="advertise"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<h3>Get rates and availability</h3>
<label>Your name <input name="name" required></label><label>Business <input name="business" required></label><label>Email <input name="email" type="email" required></label><label>Phone <input name="phone" type="tel"></label>
<label>Interested in <select name="spot" id="ad-spot">${AD_SPOTS.filter(a => !AD_CUT.test(a[0])).map(a => `<option>${esc(a[0])}</option>`).join("")}<option>Not sure yet</option></select></label>
<label>Budget per month <select name="budget"><option>Not sure</option><option>Under $250</option><option>$250 to $500</option><option>$500 to $1,000</option><option>$1,000+</option></select></label>
<label class="pf-msg">Anything else? <textarea name="message" rows="3"></textarea></label><button class="btn" type="submit">Send, we'll reply within one business day</button></form>
</aside></div>
</div></section>`;
}
// ---------- Weather, markets 2.0, traffic ----------
const WX_CITIES = [["Temple", 31.0982, -97.3428], ["Belton", 31.0560, -97.4645], ["Killeen", 31.1171, -97.7278], ["Harker Heights", 31.0835, -97.6597], ["Copperas Cove", 31.1241, -97.9031], ["Salado", 30.9471, -97.5386], ["Waco", 31.5493, -97.1467], ["Gatesville", 31.4352, -97.7439], ["Lampasas", 31.0638, -98.1817]];
const cityChips = (id, first) => `<div class="tdo-chips wx-chips" id="${id}">${WX_CITIES.map((c, i) => `<button type="button" data-city="${c[0]}" data-lat="${c[1]}" data-lon="${c[2]}"${i === first ? ' class="on"' : ""}>${c[0]}</button>`).join("")}</div>`;
function weatherPage() {
  return `<div class="page-hero"><div class="wrap"><span class="kicker">Live</span><h1>254 Weather <span>Center</span></h1><p>Current conditions, hourly and 7-day forecasts, live radar and official National Weather Service warnings for Temple, Belton, Killeen, Waco and the rest of Central Texas.</p></div></div>
<section class="block"><div class="wrap">
${cityChips("wx-city", 0)}
<div id="wx-alerts" class="wx-alerts" aria-live="polite"></div>
<div class="wx-grid"><div>
<div class="wx-now" id="wx-now"><p class="sb-when">Loading current conditions…</p></div>
<h2 class="list-head">Next <span>12 hours</span></h2><div class="wx-hourly" id="wx-hourly"></div>
<h2 class="list-head">7-day <span>forecast</span></h2><div class="wx-week" id="wx-week"></div>
</div><aside>
<div class="module"><h2>Live radar</h2><a href="https://radar.weather.gov/station/kgrk/standard" target="_blank" rel="noopener"><img class="wx-radar" id="wx-radar" src="https://radar.weather.gov/ridge/standard/KGRK_loop.gif" alt="National Weather Service radar loop for Central Texas (Granger, KGRK)" width="600" height="550" loading="lazy"></a><p class="hs-note">NWS radar loop from Granger (KGRK), which covers Bell, McLennan and Coryell counties. Tap for the interactive map.</p></div>
<div class="module"><h2>Stay safe</h2><ul class="city-list"><li><a href="https://www.weather.gov/fwd/" target="_blank" rel="noopener">NWS Fort Worth office (forecasts &amp; warnings)</a></li><li><a href="https://www.weather.gov/fwd/hazards" target="_blank" rel="noopener">Hazardous weather outlook</a></li><li><a href="https://www.spc.noaa.gov/" target="_blank" rel="noopener">Storm Prediction Center outlooks</a></li><li><a href="https://www.ercot.com/" target="_blank" rel="noopener">ERCOT grid conditions</a></li><li><a href="/traffic/">254 road conditions</a></li></ul></div>
<div class="module"><h2>Storm damage?</h2><p>Roof, AC, fence or tree damage after a storm?</p><a class="more" href="/home-pros/">254 Home Pros →</a></div>
</aside></div>
<p class="hs-note">Forecasts, observations and warnings come straight from the <a href="https://www.weather.gov/" target="_blank" rel="noopener">National Weather Service</a> and update every time you open this page. Warnings are shown exactly as the NWS issues them. For life-threatening weather, follow local officials and your phone's emergency alerts.</p>
</div></section>`;
}
const MARKET_WIDGET2 = `<div class="tradingview-widget-container market-widget"><div class="tradingview-widget-container__widget"></div>
<script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-market-quotes.js" async>
{"width":"100%","height":520,"colorTheme":"light","isTransparent":true,"locale":"en","symbolsGroups":[{"name":"Stocks","symbols":[{"name":"FOREXCOM:SPXUSD","displayName":"S&P 500"},{"name":"FOREXCOM:NSXUSD","displayName":"Nasdaq 100"},{"name":"FOREXCOM:DJI","displayName":"Dow 30"},{"name":"AMEX:IWM","displayName":"Russell 2000 (IWM ETF)"}]},{"name":"Energy & metals","symbols":[{"name":"TVC:USOIL","displayName":"WTI crude oil"},{"name":"TVC:UKOIL","displayName":"Brent crude oil"},{"name":"CAPITALCOM:NATURALGAS","displayName":"Natural gas"},{"name":"TVC:GOLD","displayName":"Gold"},{"name":"TVC:SILVER","displayName":"Silver"}]}]}
</script></div>
`;
const CRYPTO_WIDGET = `<div class="tradingview-widget-container market-widget"><div class="tradingview-widget-container__widget"></div>
<script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-market-quotes.js" async>
{"width":"100%","height":340,"colorTheme":"light","isTransparent":true,"locale":"en","symbolsGroups":[{"name":"Crypto","symbols":[{"name":"BITSTAMP:BTCUSD","displayName":"Bitcoin"},{"name":"BITSTAMP:ETHUSD","displayName":"Ethereum"},{"name":"COINBASE:SOLUSD","displayName":"Solana"},{"name":"BITSTAMP:XRPUSD","displayName":"XRP"},{"name":"CRYPTOCAP:TOTAL","displayName":"Total crypto market cap"}]}]}
</script></div>
`;
const marketsTop = () => `<h2 class="list-head">Live <span>markets</span></h2>${MARKET_WIDGET2}<p class="hs-note">Quotes from TradingView. Stock, bond and commodity prices may be delayed and don't move when U.S. markets are closed (nights, weekends and market holidays). Russell 2000 is shown through its biggest tracking fund, IWM.</p>
<h2 class="list-head" id="crypto">Crypto &amp; <span>digital assets</span></h2>${CRYPTO_WIDGET}<p class="hs-note">Crypto trades 24/7, so these prices move around the clock. Prices are volatile. This is market information, not investment advice.</p>
<h2 class="list-head">Mortgage <span>rates</span></h2>${rateCards()}<p class="src"><a href="/real-estate/#housing-dashboard">Full 254 Housing Dashboard →</a></p>`;
const TRAFFIC_RX = /\bI-35\b|\bI-14\b|US 190|US 84|\bSH ?6\b|SH ?317|Loop 121|TxDOT|highway|lane closure|road (work|closure|construction|project)|intersection closed|bridges?\b|interchange|traffic/i;
function trafficPage() {
  const roads = ALL.filter(s => TRAFFIC_RX.test(s.title + " " + s.dek)).slice(0, 10);
  const proj = CM.items.filter(x => x.type === "Roads" || TRAFFIC_RX.test(x.n + " " + x.d + " " + (x.eta || "")));
  return `<div class="page-hero"><div class="wrap"><span class="kicker">Live</span><h1>254 <span>Traffic</span></h1><p>Live traffic, crashes, lane closures and road construction on I-35, I-14/US 190, US 84, SH 317 and SH 6 across Bell, McLennan and Coryell counties.</p></div></div>
<section class="block"><div class="wrap">
${cityChips("tr-city", 0)}
<div class="tr-legend"><span><b>Live now:</b> crashes, slowdowns and hazards reported by drivers (Waze map)</span><span><b>Scheduled:</b> planned lane closures from TxDOT (DriveTexas)</span><span><b>Coming:</b> future construction and road projects (below)</span></div>
<div class="tr-map"><iframe id="tr-map" title="Live traffic map" src="https://embed.waze.com/iframe?zoom=12&lat=31.0982&lon=-97.3428&ct=livemap" width="100%" height="520" allowfullscreen loading="lazy"></iframe></div>
<p class="hs-note">Live map by Waze, based on reports from drivers. Always follow posted signs and officers on scene.</p>
<div class="tr-btns"><a class="btn" href="https://drivetexas.org/" target="_blank" rel="noopener">Official closures: DriveTexas ↗</a><a class="btn alt" href="https://www.txdot.gov/about/districts/waco-district.html" target="_blank" rel="noopener">TxDOT Waco District ↗</a><a class="btn alt" href="https://www.txdot.gov/projects/project-tracker.html" target="_blank" rel="noopener">TxDOT project tracker ↗</a></div>
<div class="city-grid"><div>
<h2 class="list-head">Road <span>news</span></h2>${roads.length ? `<div class="rows">${roads.map(s => row(s, false, "side")).join("")}</div>` : '<p class="sb-when">No road stories right now.</p>'}
</div><aside>
<div class="module"><h2>Road projects</h2>${proj.length ? `<ul class="city-list">${proj.map(x => `<li><a href="${x.url}">${esc(x.n)}</a><span class="cm-st ${CM_CLS[x.status] || ""}">${esc(x.status)}</span></li>`).join("")}</ul>` : "<p>None listed.</p>"}<a class="more" href="/coming-to-the-254/">Coming to the 254 →</a></div>
<div class="module"><h2>Weather on the roads</h2><p>Storms, flooding or ice on the way?</p><a class="more" href="/weather/">254 Weather Center →</a></div>
</aside></div></div></section>`;
}
// ---------- Cities, project pages, search ----------
const CITIES = [
  ["temple", "Temple", "Bell", /\bTemple\b/, ["Temple"], "Temple is Bell County's medical and rail hub, home to Baylor Scott & White Medical Center and a fast-growing industrial park."],
  ["belton", "Belton", "Bell", /(?<!Lake )\bBelton\b|UMHB|Mary Hardin-Baylor|Bell County (Commissioners|Justice|Courthouse)/, ["Belton"], "Belton is the Bell County seat, home to UMHB, Lake Belton and the county courthouse."],
  ["killeen", "Killeen", "Bell", /\bKilleen\b|Fort (Hood|Cavazos)/, ["Killeen"], "Killeen is the 254's largest city and the gateway to Fort Hood."],
  ["harker-heights", "Harker Heights", "Bell", /Harker Heights|Nolanville/, ["Harker Heights"], "Harker Heights is a fast-growing retail and restaurant hub along I-14 between Killeen and Belton."],
  ["copperas-cove", "Copperas Cove", "Coryell", /Copperas Cove/, ["Copperas Cove"], "Copperas Cove sits on the west side of Fort Hood in Coryell County."],
  ["salado", "Salado", "Bell", /\bSalado\b/, ["Salado"], "Salado is the historic village on Salado Creek between Belton and Georgetown."],
  ["waco", "Waco", "McLennan", /\bWaco\b|Woodway|Hewitt|Lacy Lakeview|Bellmead|Robinson|China Spring|McGregor|Lorena|McLennan|Baylor(?! Scott)/, ["Waco", "Woodway", "Hewitt", "Lacy Lakeview", "Bellmead", "Robinson", "McGregor", "Lorena"], "Waco is the McLennan County seat, home to Baylor University, Magnolia and a booming riverfront."]
].map(([slug, name, county, rx, cm, blurb]) => ({ slug, name, county, rx, cm, blurb, url: "/" + slug + "/" }));
const cityOf = name => CITIES.find(c => c.cm.includes(name) || c.name === name);
const cityStories = c => ALL.filter(s => c.rx.test([s.city, s.title, s.dek].join(" ")));
const cmId = x => x.id || cmSlug(x.n + " " + x.city);
CM.items.forEach(x => { x.id = cmId(x); x.url = "/coming-to-the-254/" + x.id + "/"; x.hist = x.hist && x.hist.length ? x.hist : [[x.added || CM.updated, x.status, "Added to the Coming to the 254 tracker."]]; });
const CITY_LL = Object.assign({}, ...WX_CITIES.map(c => ({ [c[0]]: [c[1], c[2]] })), { McGregor: [31.4435, -97.4092], Woodway: [31.5063, -97.2295], "Lacy Lakeview": [31.6293, -97.1036], Hewitt: [31.4624, -97.1964], Stephenville: [32.2207, -98.2023], Nolanville: [31.0796, -97.6061], Bellmead: [31.5941, -97.1089], Robinson: [31.4677, -97.1144], Rogers: [30.9324, -97.2264], Lorena: [31.3866, -97.2153], "Valley Mills": [31.6593, -97.4719], Lometa: [31.2163, -98.3928], Mart: [31.5424, -96.8336], "Fort Hood": [31.1349, -97.7797], Moody: [31.3082, -97.3614], Clifton: [31.7824, -97.5767] });
CM.items.forEach(x => { if (x.geo) { x.ll = x.geo; x.approx = false; return; } const c = CITY_LL[x.city]; if (!c) return; let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; x.ll = [+(c[0] + ((h % 100) - 50) / 6000).toFixed(5), +(c[1] + (((h >> 7) % 100) - 50) / 6000).toFixed(5)]; x.approx = true; });
const cmMap = x => /\d/.test(x.where || "") ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.where.split(",")[0] + ", " + x.city + ", TX")}` : "";
function projectPage(x) {
  const crumbs = [["Home", "/"], ["Coming to the 254", "/coming-to-the-254/"], [x.n, x.url]];
  const c = cityOf(x.city), map = cmMap(x);
  const more = CM.items.filter(y => y !== x && (y.city === x.city || (c && c.cm.includes(y.city)))).slice(0, 6);
  const story = x.story ? ALL.find(s => s.url === x.story) : null;
  const ans = `${x.n} ${x.status === "Now open" ? "is open" : x.status === "Closed" ? "has closed" : x.status === "Closing" ? "is closing" : x.status === "Announced" ? "has been announced" : "is " + x.status.toLowerCase().replace("permit filed", "in the permit stage")} in ${x.city}, Texas${x.where && x.where !== x.city ? ", at " + x.where : ""}.${x.eta && x.eta !== "TBA" ? " Expected timing: " + x.eta + "." : " No opening date has been announced."}`;
  const q = `Is ${x.n} ${/Now open|Closed|Closing/.test(x.status) ? "open" : "coming"} to ${x.city}, Texas?`;
  const html = `<div class="page-hero"><div class="wrap">${crumbsHtml(crumbs)}<span class="cm-st ${CM_CLS[x.status] || ""}">${esc(x.status)}</span><h1>${esc(x.n)}</h1><p>${esc(x.city)}, Texas · ${esc(x.type)}</p></div></div>
<section class="block"><div class="wrap prose">
<p class="short-ans"><b>Short answer:</b> ${esc(ans)}</p>
<div class="pj-facts"><div><span>Status</span><b>${esc(x.status)}</b></div><div><span>Expected</span><b>${esc(x.eta || "TBA")}</b></div><div><span>Location</span><b>${esc(x.where || x.city)}</b>${map ? ` <a href="${map}" target="_blank" rel="noopener">Map ↗</a>` : ""}</div><div><span>Type</span><b>${esc(x.type)}</b></div></div>
<p>${esc(x.d)}</p>
<h2>Timeline</h2><ol class="pj-hist">${x.hist.slice().reverse().map(h => `<li><time datetime="${h[0]}">${fmt(h[0])}</time><span class="cm-st ${CM_CLS[h[1]] || ""}">${esc(h[1])}</span> ${esc(h[2] || "")}</li>`).join("")}</ol>
<p class="src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a>${story ? ` · Our story: <a href="${story.url}">${esc(story.title)}</a>` : ""}. "Permit filed" dates come from construction filings and often change. Know more? <a href="/contact/?topic=tip">Send us a tip</a>.</p>
${more.length ? `<h2>Also coming to ${esc(c ? c.name : x.city)}</h2><div class="cm-grid">${more.map(cmCard).join("")}</div>` : ""}
${isBell(x.city) ? GROWTH_PARTNER(x.city, false) : ""}
<p class="src"><a href="/coming-to-the-254/">← Everything coming to the 254</a>${c ? ` · <a href="${c.url}">${esc(c.name)} news</a>` : ""}</p>
</div></section>`;
  return { html, crumbs, faq: [[q, ans]] };
}
// ---------- Top 254 Companies in the 254 ----------
const cosb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/companies.js"), "utf8"), cosb); } catch (e) { dataErr("companies.js", e); }
const CO = cosb.window.COMPANIES || { updated: "", items: [] };
// The 254 Portrait
const ppsb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/people.js"), "utf8"), ppsb); } catch (e) { }
const PPL = (ppsb.window.PEOPLE || { items: [] }).items || [];
const PMAN = fs.existsSync(path.join(ACACHE, "portraits/manifest.json")) ? JSON.parse(fs.readFileSync(path.join(ACACHE, "portraits/manifest.json"), "utf8")) : {};
PPL.forEach(p => { p.img = PMAN[p.id] ? "/assets/portraits/" + p.id + ".webp" : null; p.symbolic = !PMAN[p.id] || PMAN[p.id].symbolic; });
const PBY = Object.fromEntries(PPL.map(p => [p.id, p]));
const ptLabel = p => p.symbolic ? "254 Portrait: symbolic editorial illustration, not a likeness" : "254 Portrait: editorial illustration drawn from an authorized photo" + (p.credit ? " (photo: " + p.credit + ")" : "");
const ptFig = p => `<figure class="pt pt-${esc(p.kind || "community")}">${p.img ? `<img src="${p.img}" width="640" height="800" loading="lazy" alt="${esc(p.symbolic ? "Symbolic illustration for " + p.name : "Engraved editorial illustration of " + p.name)}">` : ""}<figcaption><b>${esc(p.name)}</b><span>${esc([p.title, p.org].filter(Boolean).join(", "))}</span><small>${esc(ptLabel(p))}</small></figcaption></figure>`;
const ptStrip = (list, title) => { list = list.filter(Boolean); return list.length ? `<section class="pt-strip"><h2 class="rp-h">${title}</h2><div class="pt-row">${list.map(ptFig).join("")}</div></section>` : ""; };
const CO_COUNTIES = ["Bell", "McLennan", "Coryell", "Erath", "Hill", "Bosque", "Hamilton", "Somervell", "Eastland", "Falls", "Limestone", "Milam"];
const coKey = x => x.kw || x.n.replace(/\s*\(.*?\)/g, "").replace(/,? (Inc\.|Co\.|LLP|P\.C\.|PC|N\.A\.|Ltd\.)$/, "");
CO.items.forEach(x => {
  x.url = "/top-companies/" + x.id + "/";
  x.rx = new RegExp("\\b" + coKey(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
  const host = (String(x.src[1]).match(/^https?:\/\/(?:www\.)?([^/]+)/) || [])[1] || "", w = coKey(x).toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" ").filter(t => t.length >= 4);
  x.official = !!host && w.some(t => host.replace(/[^a-z0-9]/g, "").includes(t));
});
const coCi = c => { const i = CO_COUNTIES.indexOf(c); return i < 0 ? 99 : i; }, coCo = x => x.county === "Multiple" ? "Several counties" : x.county + " County";
const coSort = (a, b) => (coCi(a.county) - coCi(b.county)) || a.n.localeCompare(b.n);
const coCard = x => `<article class="cm-card co-card" id="${esc(x.id)}" data-id="${esc(x.id)}" data-n="${esc(x.n)}" data-st="${esc(x.ind)}" data-city="${esc(x.county)}" data-type="${esc(x.ind)}" data-q="${esc((x.n + " " + x.city + " " + x.county + " " + x.ind + " " + x.d).toLowerCase())}">
<div class="cm-top"><span class="cm-type">${esc(x.ind)}</span></div><h3><a href="${x.url}">${esc(x.n)}</a></h3><p class="cm-where">📍 ${esc(x.city)} · ${esc(coCo(x))}</p><p class="cm-d">${esc(x.d)}</p></article>`;
const coStories = x => ALL.filter(s => x.rx.test([s.title, s.dek, ...(s.body || [])].join(" "))).slice(0, 8);
const coTracker = x => CM.items.filter(y => x.rx.test(y.n));
const CO_HOW = `We picked the 254 businesses that matter most in the 254 area code using public information: size (local jobs, facilities and investment), local headquarters or ownership, major recent projects and long local history, spread across counties and industries so no single town or sector dominates. The list is not ranked. No company pays to be on it, and advertising or sponsorship never affects who is included. Government agencies, school districts, chambers and economic development groups are not included.`;
const coNames = (l, n) => gList(l.slice(0, n || 8).map(x => x.n));
const coIn = c => CO.items.filter(x => x.city === c);
GUIDES["top-companies"] = { url: "/top-companies/", name: "Top 254 Companies in the 254", date: () => CO.updated, towns: () => CO.items.map(x => x.city),
  faq: () => [
    ["What are the biggest companies in Waco, Texas?", `Our list includes ${coIn("Waco").length} Waco companies, among them ${coNames(coIn("Waco").filter(x => /employ|workers|jobs|headquart|\$|plant|since/i.test(x.d)), 10)}. See the full Top 254 Companies in the 254 list for every one, by industry.`],
    ["What are the largest employers in Temple, Texas?", `Temple companies on our list include ${coNames(coIn("Temple").filter(x => /employ|workers|headquart|\$|plant/i.test(x.d)), 10)}, plus Baylor Scott & White Health, which is headquartered in Temple.`],
    ["What major companies are in Killeen and Harker Heights?", `Killeen and Harker Heights companies on our list include ${coNames(coIn("Killeen").concat(coIn("Harker Heights")), 12)}.`],
    ["How was the Top 254 Companies in the 254 list chosen?", CO_HOW],
    ["Can a company pay to be on the list?", "No. No company pays to be included, and advertising or sponsorship never affects the list. Companies are chosen from public information using the same criteria for everyone."],
    ["How do I suggest a company or correct a listing?", `Use our <a href="/contact/?topic=tip">contact form</a> and tell us the company, its city and a public source (company site, news story, EDC or state filing). We review the list at least once a year.`]] };
function topCoPage() {
  const items = CO.items.slice().sort(coSort);
  const counties = CO_COUNTIES.filter(c => items.some(x => x.county === c)), inds = [...new Set(items.map(x => x.ind))].sort();
  return `<div class="page-hero"><div class="wrap"><span class="kicker">Business</span><h1>Top 254 Companies <span>in the 254</span></h1><p>The 254 most important businesses in Central Texas, by county and industry. From Baylor Scott &amp; White and McLane to family banks, builders, manufacturers and landmark restaurants, with links to their sites and our coverage.</p></div></div>
<section class="block"><div class="wrap">
<div class="cm-stats"><div><b>${items.length}</b><span>companies</span></div><div><b>${counties.length}</b><span>counties</span></div><div><b>${inds.length}</b><span>industries</span></div><div><b>${new Set(items.map(x => x.city)).size}</b><span>towns</span></div></div>
<div class="sb-filters"><input class="cm-search" id="cm-q" type="search" placeholder="Search: bank, Waco, manufacturing, Stephenville..."><div class="tdo-chips" id="cm-city"><button class="chip on" data-v="all">All counties</button>${counties.map(c => `<button class="chip" data-v="${esc(c)}">${esc(c)} County</button>`).join("")}</div><div class="tdo-chips" id="cm-type"><button class="chip on" data-v="all">All industries</button>${inds.map(t => `<button class="chip" data-v="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>
<p class="sb-upd">Updated ${esc(gDate(CO.updated))}. Not ranked; listed by county, then name. Know a company that belongs here? <a href="/contact/?topic=tip">Tell us</a>.</p>
<div class="cm-grid">${items.map(coCard).join("")}</div>
<p class="cm-none" id="cm-none" hidden>No companies match that search. Try another word, county or industry.</p>
<h2 class="list-head">How we <span>chose</span></h2><p>${CO_HOW}</p>
${guideExtras("top-companies")}
${COMING_PROMO}${JOBS_PROMO}
</div></section>`;
}
function companyPage(x) {
  const crumbs = [["Home", "/"], ["Business", "/business/"], ["Top 254 Companies", "/top-companies/"], [x.n, x.url]];
  const st = coStories(x), tr = coTracker(x), c = cityOf(x.city);
  const sameInd = CO.items.filter(y => y !== x && y.ind === x.ind).sort((a, b) => (b.county === x.county) - (a.county === x.county) || a.n.localeCompare(b.n)).slice(0, 6);
  const sameTown = CO.items.filter(y => y !== x && y.city === x.city && !sameInd.includes(y)).slice(0, 6);
  const ans = `${x.n} is a ${x.ind.toLowerCase().replace(" & ", " and ")} business ${x.county === "Multiple" ? "with locations across Central Texas" : "in " + x.city + ", " + x.county + " County, Texas"}, and one of 254 Texas Insider's Top 254 Companies in the 254. ${x.d.replace(/\.?$/, ".")}`;
  const faq = [[`What does ${x.n} do?`, esc(ans)], [`Where is ${x.n} located?`, x.county === "Multiple" ? `${esc(x.n)} has locations across the 254 area code of Central Texas.` : `${esc(x.n)} is in ${esc(x.city)}, in ${esc(x.county)} County, Texas (the 254 area code).`]];
  const html = `<div class="page-hero"><div class="wrap">${crumbsHtml(crumbs)}<span class="kicker">Top 254 Companies in the 254</span><h1>${esc(x.n)}</h1><p>${esc(x.city)}${x.county === "Multiple" ? "" : ", Texas"} · ${esc(coCo(x))} · ${esc(x.ind)}</p></div></div>
<section class="block"><div class="wrap prose">
<p class="short-ans"><b>Short answer:</b> ${esc(ans)}</p>
<div class="pj-facts"><div><span>City</span><b>${esc(x.city)}</b></div><div><span>County</span><b>${esc(x.county)}</b></div><div><span>Industry</span><b>${esc(x.ind)}</b></div><div><span>${x.official ? "Website" : "Source"}</span><b><a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.official ? x.src[0] : "View source")}</a></b></div></div>
<h2>Why it's on the list</h2><p>${esc(x.n)} is one of the businesses that shape the ${x.county === "Multiple" ? "Central Texas" : esc(x.county) + " County"} economy. ${CO_HOW.split(". ").slice(0, 1).join("")}. The list is not ranked and no company pays to be included.</p>
${x.promo ? `<div class="co-promo"><div class="gp-kick"><span class="sp-tag">Sponsored</span> ${esc(x.n)}</div><h2>Need commercial HVAC service in the 254?</h2>${(x.phones || []).length ? `<div class="pj-facts">${x.phones.map(ph => `<div><span>${esc(ph[0])}</span><b><a href="tel:+1${ph[1].replace(/\D/g, "")}">${esc(ph[1])}</a></b></div>`).join("")}</div>` : ""}${x.form ? `<form class="pros-form" id="co-form" name="${esc(x.form)}" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/"><input type="hidden" name="form-name" value="${esc(x.form)}"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<h3>Request service</h3><p class="pros-sub">Tell us about your equipment and the issue. A dispatcher will reach back out to schedule an in-person evaluation. For emergencies, call the 24/7 service line.</p>
<div class="pf-row"><label>First name <input name="first-name" required></label><label>Last name <input name="last-name" required></label><label>Company <input name="company"></label><label>Phone <input name="phone" type="tel" required></label><label>Email <input name="email" type="email" required></label><label>Jobsite name <input name="jobsite-name"></label><label>Jobsite address <input name="jobsite-address" required></label><label>City <input name="city" required></label><label>Zip <input name="zip" inputmode="numeric"></label></div>
<label class="pf-msg">Equipment and service needs <textarea name="message" rows="4" required></textarea></label><button class="btn" type="submit">Send service request</button></form>` : ""}</div>` : ""}
${ptStrip(PPL.filter(p => p.co === x.id), "Leadership")}${st.length ? `<h2>Our coverage of ${esc(x.n)}</h2><div class="rows">${st.map(s => row(s, false, "side")).join("")}</div>` : `<p>We haven't written about ${esc(x.n)} yet. Have news about this company? <a href="/contact/?topic=tip">Send us a tip</a>.</p>`}
${tr.length ? `<h2>On the Coming to the 254 tracker</h2><div class="cm-grid">${tr.map(cmCard).join("")}</div>` : ""}
${sameInd.length ? `<h2>More ${esc(x.ind)} companies in the 254</h2><ul class="city-list">${sameInd.map(y => `<li><a href="${y.url}">${esc(y.n)}</a><span>${esc(y.city)}</span></li>`).join("")}</ul>` : ""}
${sameTown.length ? `<h2>More top companies in ${esc(x.city)}</h2><ul class="city-list">${sameTown.map(y => `<li><a href="${y.url}">${esc(y.n)}</a><span>${esc(y.ind)}</span></li>`).join("")}</ul>` : ""}
${faqHtml("Quick <span>answers</span>", faq)}
<p class="src">Source: <a href="${esc(x.src[1])}" target="_blank" rel="noopener">${esc(x.src[0])}</a>. Last checked ${esc(gDate(CO.updated))}. Something out of date? <a href="/contact/?topic=tip">Tell us</a>.</p>
<p class="src"><a href="/top-companies/">← All Top 254 Companies in the 254</a>${c ? ` · <a href="${c.url}">${esc(c.name)} news</a>` : ""}</p>
</div></section>`;
  const org = { "@context": "https://schema.org", "@type": "Organization", name: x.n, description: x.d, address: { "@type": "PostalAddress", addressLocality: x.city, addressRegion: "TX", addressCountry: "US" }, areaServed: { "@type": "AdministrativeArea", name: x.county + " County, Texas" } };
  if (x.official) { org.url = x.src[1]; org.sameAs = [x.src[1]]; }
  if (x.phones && x.phones.length) org.telephone = "+1-" + x.phones[0][1];
  return { html, crumbs, faq, org };
}
function cityPage(c) {
  const st = cityStories(c), cm = CM.items.filter(x => c.cm.includes(x.city)).sort((a, b) => CM_ORDER.indexOf(a.status) - CM_ORDER.indexOf(b.status));
  const today = new Date().toISOString().slice(0, 10);
  const ev = (EV.events || []).filter(e => c.cm.includes(e.city) && e.e >= today).sort((a, b) => a.s.localeCompare(b.s)).slice(0, 8);
  const sch = SCHOOLS.filter(s => c.cm.includes(s.city) || s.city === c.name);
  const lead = st[0], rest = st.slice(1, 16);
  const html = `<div class="page-hero"><div class="wrap">${crumbsHtml([["Home", "/"], [c.name, c.url]])}<span class="kicker">${esc(c.county)} County</span><h1>${esc(c.name)} <span>news</span></h1><p>${esc(c.blurb)} Business, economic development, real estate and government in ${esc(c.name)}, updated daily.</p></div></div>
<section class="block"><div class="wrap"><div class="city-nav">${CITIES.map(x => `<a href="${x.url}"${x === c ? ' class="on" aria-current="page"' : ""}>${esc(x.name)}</a>`).join("")}</div>
<div class="city-grid"><div>
<h2 class="list-head">Latest in <span>${esc(c.name)}</span></h2>
${lead ? `<a class="city-lead" href="${lead.url}">${art(lead, "row-top")}<span class="cat">${esc(catLabel(lead.cat))}</span><h3>${esc(lead.title)}</h3><p>${esc(lead.dek)}</p><time datetime="${lead.date}">${fmt(lead.date)}</time></a>` : `<p class="sb-when">No ${esc(c.name)} stories yet. <a href="/contact/?topic=tip">Send us a tip</a>.</p>`}
<div class="rows">${rest.map(s => row(s, false, "side")).join("")}</div>
</div><aside>
<div class="module"><h2>Coming to ${esc(c.name)}</h2>${cm.length ? `<ul class="city-list">${cm.slice(0, 10).map(x => `<li><a href="${x.url}">${esc(x.n)}</a><span class="cm-st ${CM_CLS[x.status] || ""}">${esc(x.status)}</span></li>`).join("")}</ul>` : "<p>Nothing announced right now.</p>"}<a class="more" href="/coming-to-the-254/#${c.slug}">Full tracker →</a></div>
${c.county === "Bell" ? GROWTH_PARTNER(c.name, false) : ""}
</aside></div></div></section>`;
  return { html, n: st.length };
}
const BASIS = { original: ["Original reporting", "We gathered this ourselves: interviews, attendance or our own records requests."], records: ["Checked against public records", "Key facts confirmed in the public records linked below."], summary: ["Summary of other reporting", "This story summarizes reporting by the outlets credited below. Read them for full details."] };
const basisHtml = s => { const b = BASIS[s.basis]; return b ? `<p class="basis basis-${s.basis}"><b>${b[0]}.</b> ${b[1]} <a href="/standards/">Our standards</a></p>` : ""; };
function related(s) {
  const c = CITIES.find(x => x.rx.test([s.city, s.title].join(" ")));
  const sc = (x) => (x.cat === s.cat ? 2 : 0) + (c && c.rx.test([x.city, x.title, x.dek].join(" ")) ? 3 : 0) + (x.city && x.city === s.city ? 1 : 0);
  const pick = ALL.filter(x => x.id !== s.id).map(x => [sc(x), x]).sort((a, b) => b[0] - a[0] || (a[1].date < b[1].date ? 1 : -1)).slice(0, 3).map(a => a[1]);
  return { pick, c };
}
const nextUp = s => s.cat === "sports" ? ["/scoreboard/", "254 Scoreboard", "Scores, schedules and the playoff tracker for every 254 school."] : /business|growth|real-estate/.test(s.cat) ? ["/coming-to-the-254/", "Coming to the 254", "Every new restaurant, store and project on the way, with status and dates."] : s.cat === "things-to-do" ? ["/things-to-do/", "The 254 weekend guide", "Events in Temple, Belton, Salado and Waco, updated every morning."] : null;
// ---------- FAQ + service markup helpers (SEO / AEO) ----------
const AREAS = ["Bell County, TX", "McLennan County, TX", "Coryell County, TX", "Lampasas County, TX", "Temple, TX", "Killeen, TX", "Waco, TX", "Belton, TX", "Harker Heights, TX", "Copperas Cove, TX"];
const faqHtml = (title, items) => `<section class="faq"><h2 class="list-head">${title}</h2>${items.map(q => `<details><summary>${esc(q[0])}</summary><p>${q[1]}</p></details>`).join("")}</section>`;
const faqLd = items => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map(q => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: strip(q[1]) } })) });
const serviceLd = (name, desc, url, types) => ({ "@context": "https://schema.org", "@type": "Service", name, description: desc, url: abs(url), provider: { "@id": SITE + "/#org" }, areaServed: AREAS.map(a => ({ "@type": "Place", name: a })), serviceType: types });
const TAX_FAQ = [
  ["When is the homestead exemption deadline in Texas?", "File by <b>April 30</b> with your county appraisal district (Bell, McLennan or Coryell). It's free. If you missed it, you can file late, up to two years after the tax bill's delinquency date, and get a refund."],
  ["How much does the Texas homestead exemption save?", "It takes <b>$140,000 off your home's value for school taxes</b>, and some cities and counties take off more. It also caps how fast your taxable value can rise to 10% a year, starting the year after you qualify."],
  ["What is the deadline to protest my property appraisal?", "<b>May 15</b>, or 30 days after your notice of appraised value is mailed, whichever is later. If the deadline falls on a weekend or holiday, it moves to the next business day."],
  ["Do I need to pay a company to file my homestead exemption?", "No. Filing is free with your county appraisal district, online or with the state's Form 50-114. Ignore mailers that charge a fee to do it for you."]
];
const HOME_FAQ = [
  ["Is 254 Home Pros free for homeowners?", "Yes. Requesting a pro is free and there's no obligation."],
  ["How many companies get my request?", "One local partner per trade you pick. We don't sell your request to a list of competing companies."],
  ["How do I check that a Texas contractor is licensed?", "AC and electrical licenses can be checked with the <a href=\"https://www.tdlr.texas.gov/LicenseSearch/\" target=\"_blank\" rel=\"noopener\">TDLR license search</a>. Plumbers are licensed by the <a href=\"https://tsbpe.texas.gov/\" target=\"_blank\" rel=\"noopener\">Texas State Board of Plumbing Examiners</a>. Always ask for proof of insurance too."],
  ["What areas does 254 Home Pros cover?", "Bell, McLennan, Coryell and Lampasas counties, including Temple, Belton, Killeen, Harker Heights, Copperas Cove, Salado, Waco, Hewitt, Woodway, Gatesville and Lampasas."]
];
const BUILD_FAQ = [
  ["How do I find a commercial HVAC, plumbing or roofing contractor in Central Texas?", "Send a free project request through 254 Build &amp; Facilities. Pick the trades you need and we connect you with vetted local commercial partners in Bell, McLennan and Coryell counties."],
  ["Where do Temple, Killeen, Waco and Belton post public bids?", "Each city posts bids on its purchasing page; Killeen uses OpenGov and Killeen ISD uses IonWave. State agency, TxDOT and university bids are on the Texas Electronic State Business Daily. Links are in the 254 Bid Board on this page."],
  ["Do commercial projects in Texas need TDLR accessibility registration?", "Generally, yes, for projects with a total estimated cost of $50,000 or more. See the <a href=\"https://www.tdlr.texas.gov/ab/\" target=\"_blank\" rel=\"noopener\">TDLR Architectural Barriers program</a>."],
  ["Are there utility rebates for commercial HVAC in Central Texas?", "If your building is on Oncor's lines, high-efficiency HVAC can qualify for instant discounts through participating distributors, and rural sites have a separate program. Ask your contractor to include them in the quote."]
];
// ---------- 254 Home Pros (residential lead hub) ----------
const HOME_TRADES = [["AC & Heating", "❄️"], ["Plumbing", "🚰"], ["Electrical", "⚡"], ["Roofing", "🏠"], ["Foundation Repair", "🧱"], ["Pest Control", "🐜"], ["Garage Doors", "🚪"], ["Fencing", "🪵"], ["Landscaping & Lawn", "🌳"], ["Tree Service", "🪓"], ["Pools & Spas", "🏊"], ["Handyman", "🔧"], ["Gutters", "🌧️"], ["Remodeling", "🛠️"], ["Painting", "🎨"], ["Cleaning", "🧽"]];
const HOME_PROMO = `<a class="bld-promo" href="/home-pros/"><b>Need a pro at the house?</b><span>AC, plumbing, roofing, foundation and more. One trusted local pro per trade, not a bidding war. →</span></a>`;
const BUILD_PROMO = `<a class="bld-promo" href="/build/"><b>Commercial project in the 254?</b><span>HVAC, plumbing, electrical, roofing, construction and more. Get connected with local commercial pros. →</span></a>`;
function homeHub() {
  const needs = HOME_TRADES.map(t => t[0]);
  const cities = ["Temple", "Belton", "Killeen", "Harker Heights", "Nolanville", "Copperas Cove", "Salado", "Waco", "Hewitt / Woodway", "Robinson", "Gatesville", "Lampasas", "Other 254"];
  return `<div class="page-hero bld-hero"><div class="wrap"><span class="kicker">Homeowners</span><h1>254 Home <span>Pros</span></h1><p>Need work done at the house? Tell us what's going on and we'll pass it to one trusted local pro in that trade. No bidding war, no sharing your number with five companies.</p><div class="btn-row"><a class="btn" href="#request">Request a pro</a><a class="btn ghost" href="#home-vendors">I'm a local pro</a></div></div></div>
<section class="block"><div class="wrap">
<div class="bld-grid"><div class="bld-main">
<form class="pros-form bld-form" id="request" name="home-request" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/"><input type="hidden" name="form-name" value="home-request"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<h2>Request a home pro</h2><p class="bld-sub">Free for homeowners. Your request goes to one local partner in each trade you pick.</p>
<div class="pf-row"><label>Your name <input name="name" required></label><label>Phone <input name="phone" type="tel" required></label><label>Email <input name="email" type="email" required></label>
<label>City <select name="city">${cities.map(c => `<option>${esc(c)}</option>`).join("")}</select></label><label>How soon? <select name="urgency"><option>Today / urgent</option><option>This week</option><option>This month</option><option>Just getting quotes</option></select></label><label>Own or rent? <select name="own_rent"><option>Own</option><option>Rent (I have the owner's OK)</option><option>Property manager / landlord</option></select></label></div>
<fieldset class="bld-needs"><legend>What do you need? (pick all that apply)</legend>${needs.map(n => `<label><input type="checkbox" name="needs[]" value="${esc(n)}"> ${esc(n)}</label>`).join("")}</fieldset>
<label class="pf-msg">What's going on? <textarea name="details" rows="4" placeholder="Upstairs AC blowing warm, water heater leaking, hail hit the roof, cracks over the doors..."></textarea></label>
<label class="bld-consent"><input type="checkbox" name="consent" value="yes" required> OK to share my request with one local partner per trade I picked so they can contact me.</label>
<button class="btn" type="submit">Send my request</button><p class="hs-note">Smell gas? Leave the house and call 911 or your gas company. Sparks or burning smell? Call 911. ${NAME} is not a contractor; partners are independent businesses. Always check that a pro is licensed and insured for their trade.</p></form>

<div class="pros" id="home-vendors"><div class="pros-head"><h2>Featured Home Pros</h2><span>Founding spots open</span></div>
<p class="pros-sub">One featured pro per trade. Homeowner requests in your trade come to you only, not to a list of competitors, and you're featured next to the local news 254 homeowners read.</p>
<div class="pros-grid">${HOME_TRADES.map(t => `<div class="pro-slot"><span class="pro-ico">${t[1]}</span><b>${esc(t[0])}</b><span>Your company here</span><a class="btn" href="#home-vendor-form" data-htrade="${esc(t[0])}">Claim this spot</a></div>`).join("")}</div>
<form class="pros-form" id="home-vendor-form" name="home-pro" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/"><input type="hidden" name="form-name" value="home-pro"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<h3>Local pros: claim your trade</h3><div class="pf-row"><label>Your name <input name="name" required></label><label>Company <input name="company" required></label><label>Trade <select name="trade" id="hv-trade">${needs.concat(["Other"]).map(c => `<option>${esc(c)}</option>`).join("")}</select></label><label>Phone <input name="phone" type="tel"></label><label>Email <input name="email" type="email" required></label><label>Website <input name="website" placeholder="optional"></label></div>
<div class="pf-row"><label>Cities you serve <input name="cities" placeholder="Temple, Belton, Killeen..."></label><label>Licensed / insured? <select name="licensed"><option>Yes</option><option>In progress</option><option>Not required for my trade</option></select></label><label>Years in business <input name="years" placeholder="optional"></label></div>
<label class="pf-msg">Anything else? <textarea name="message" rows="3" placeholder="Specialties, service area, emergency service..."></textarea></label><button class="btn" type="submit">Send, we'll call you</button><p class="hs-note">Featured listings are marked "Sponsored." ${NAME} does not endorse any business.</p></form></div>
</div>
<aside class="bld-side">
<div class="bld-box"><h3>Season checklist</h3><ul>
<li><b>Before a freeze.</b> Know where your main water shutoff is, wrap outdoor faucets and exposed pipes, and drip faucets on outside walls on the coldest nights.</li>
<li><b>Before summer.</b> Change the air filter, rinse the outdoor AC unit, and get a tune-up in spring before every company is booked.</li>
<li><b>After hail.</b> Photograph the roof, gutters and vents from the ground, call your insurance company, and be wary of storm chasers knocking on doors.</li>
<li><b>Doors sticking, new cracks?</b> Central Texas clay soil shifts with drought and rain. Have foundation movement checked early; it's cheaper.</li></ul></div>
<div class="bld-box"><h3>Hiring tips</h3><ul>
<li>Get two or three quotes for big jobs, in writing.</li>
<li>Ask for proof of insurance, and a license where your trade requires one. Look up AC and electrical licenses on the state's <a href="https://www.tdlr.texas.gov/LicenseSearch/" target="_blank" rel="noopener">TDLR license search</a> and plumbers with the <a href="https://tsbpe.texas.gov/" target="_blank" rel="noopener">Texas State Board of Plumbing Examiners</a>.</li>
<li>Don't pay in full up front. A reasonable deposit is normal; the rest when the work is done.</li></ul></div>
<div class="bld-box"><h3>More for homeowners</h3><ul><li><a href="/real-estate/#property-tax-guide">Lower your property taxes</a></li><li><a href="/real-estate/#housing-dashboard">254 Housing Dashboard</a></li><li><a href="/build/">Commercial building? 254 Build &amp; Facilities</a></li></ul></div>
</aside></div>${faqHtml("Common <span>questions</span>", HOME_FAQ)}</div></section>`;
}
function taxGuide() {
  const cad = [["Bell County", "Tax Appraisal District of Bell County", "https://bellcad.org/", "254-939-5841", "https://portal.bellcad.org/"], ["McLennan County", "McLennan Central Appraisal District", "https://mclennancad.org/", "254-752-9864", "https://mclennancad.org/"], ["Coryell County", "Coryell Central Appraisal District", "https://coryellcad.org/", "", "https://coryellcad.org/"]];
  return `<div class="taxg" id="property-tax-guide"><h2>Lower your property taxes</h2>
<div class="tg-count"><div><span>Homestead exemption deadline</span><b id="tg-hs">April 30</b><small id="tg-hs-d"></small></div><div><span>Appraisal protest deadline</span><b id="tg-pr">May 15</b><small id="tg-pr-d"></small></div></div>
<div class="tg-cols"><div><h3>1. File your homestead exemption (free)</h3><ul><li>If you own and live in your home, file once with your county appraisal district. It's free. Ignore mailers that charge a fee to do it for you.</li><li>It takes <b>$140,000 off your value for school taxes</b>, and some cities and counties take off more. It also caps how fast your taxable value can rise to 10% a year, starting the year after you qualify.</li><li>The deadline is <b>April 30</b>. Bought last year and never filed? You can file late, up to two years after the tax bill's delinquency date, and get a refund.</li><li>Use the appraisal district's online form or the state's <a href="https://comptroller.texas.gov/forms/50-114.pdf" target="_blank" rel="noopener">Form 50-114</a>. Have your Texas ID ready; the address must match the home.</li></ul></div>
<div><h3>2. Protest your value if it's too high</h3><ul><li>Value notices arrive in the spring. You can protest by <b>May 15</b> or 30 days after the notice is mailed, whichever is later.</li><li>Filing online is fastest. Bell County's portal uses the PIN printed on your notice.</li><li>Bring evidence: recent sales of similar homes nearby, photos of needed repairs, or your closing statement if you bought recently.</li><li>Many protests are settled in an informal review with appraisal staff before any formal hearing.</li></ul></div></div>
<div class="tg-cads">${cad.map(c => `<div><b>${esc(c[0])}</b><a href="${c[2]}" target="_blank" rel="noopener">${esc(c[1])} ↗</a>${c[3] ? `<a href="tel:${tel(c[3])}">📞 ${esc(c[3])}</a>` : ""}<a href="${c[4]}" target="_blank" rel="noopener">File a protest online ↗</a></div>`).join("")}</div>
<p class="hs-note">Deadlines from the <a href="https://comptroller.texas.gov/taxes/property-tax/protests/" target="_blank" rel="noopener">Texas Comptroller</a>. If a deadline falls on a weekend or holiday, it moves to the next business day. General information, not legal or tax advice.</p></div>`;
}
function militaryCorner() {
  const r = MK.rates.weekly.v / 1200, n = 360, fac = r / (1 - Math.pow(1 + r, -n)), tax = 2.0351, ins = 2000;
  const price = bah => Math.floor(((bah - ins / 12) / (1.0215 * fac + tax / 1200)) / 5000) * 5000;
  const $ = v => "$" + v.toLocaleString("en-US");
  return `<div class="mil" id="fort-cavazos"><h2>Fort Hood housing corner</h2><p class="pros-sub">Moving to Killeen, Harker Heights or Copperas Cove? Here's what your ${BAH.year} housing allowance (BAH) covers.</p>
<div class="mil-wrap"><table class="mil-t"><thead><tr><th>Rank</th><th>BAH with dependents</th><th>Without dependents</th><th>Home it could cover*</th></tr></thead><tbody>${BAH.rows.map(x => `<tr><td>${x[0]}</td><td>${$(x[1])}</td><td>${$(x[2])}</td><td>${$(price(x[1]))}</td></tr>`).join("")}</tbody></table></div>
<p class="hs-note">*Home price where a VA loan with no down payment (funding fee financed), Killeen property taxes and $2,000/yr insurance add up to the with-dependents BAH, at today's ${MK.rates.weekly.v}% average 30-year rate. BAH is monthly and tax-free for the ${esc(BAH.mha)} housing area. ${BAH.year + 1} rates are usually announced in December. <a href="https://www.travel.dod.mil/Allowances/Basic-Allowance-for-Housing/BAH-Rate-Lookup/" target="_blank" rel="noopener">Confirm your rate with the Defense Travel Management Office ↗</a></p>
<div class="mil-tips"><div><b>VA loan basics</b><p>No down payment and no monthly mortgage insurance. There is a one-time funding fee (2.15% for first use with no down payment) that can be rolled into the loan, and it's waived for veterans with a service-connected disability rating.</p></div><div><b>Buy or rent?</b><p>If you'll be here three years or more, buying with BAH can build equity, and many soldiers rent the home out after they PCS. Shorter tours usually favor renting. Use the payment calculator above with the "VA" loan type to run your numbers.</p></div><div><b>Disabled veterans</b><p>Veterans with a disability rating can get extra property tax exemptions, and a 100% rating can exempt your home entirely. Apply through your county appraisal district.</p></div></div></div>`;
}
function housingFinder() {
  const opts = HS_AREAS.map((a, i) => `<option value="${i}">${esc(a[0])}</option>`).join("");
  const z0 = HS_AREAS[0][2];
  const card = s => `<div class="sl-card" data-county="${esc(s[0])}"><span class="sl-tag ${s[4] === "HUD" ? "hud" : "tc"}">${s[4] === "HUD" ? "Rent based on income" : "Reduced rent, income limits"}</span><b>${esc(s[1])}</b><span>${esc(s[2])} · ${esc(s[0])} Co.</span><span class="sl-links">${s[3] ? `<a href="tel:${tel(s[3])}">📞 ${esc(s[3])}</a>` : ""}<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s[1].replace(/ \(.*\)/, "") + ", " + s[2] + ", TX")}" target="_blank" rel="noopener">Map ↗</a></span></div>`;
  const counties = [...new Set(SENIOR_AFF.map(s => s[0]))];
  return `<div class="hsearch" id="apartment-finder"><h3>Apartment finder</h3><div class="hs-row"><label>Area <select id="apt-area">${opts}</select></label></div><div class="hs-btns"><a id="apt-acom" class="btn" href="https://www.apartments.com/${z0}/" target="_blank" rel="noopener">Apartments.com ↗</a><a id="apt-zillow" class="btn alt" href="https://www.zillow.com/${z0}/rentals/" target="_blank" rel="noopener">Zillow rentals ↗</a><a id="apt-realtor" class="btn alt" href="https://www.realtor.com/apartments/${HS_AREAS[0][1]}" target="_blank" rel="noopener">Realtor.com rentals ↗</a></div><p class="hs-note"><b>Need income-based rent?</b> <a href="https://resources.hud.gov/" target="_blank" rel="noopener">HUD's Resource Locator</a> maps subsidized and tax-credit apartments near you, or call your local housing authority (numbers below). ${NAME} is not affiliated with any listing site.</p></div>
${localPros()}
${taxGuide()}
${militaryCorner()}
<div class="senior" id="senior-living"><h2>Senior living in the 254</h2>
<div class="sl-cols"><div class="sl-box"><h3>Senior apartments, assisted living & care</h3><div class="hs-row"><label>Area <select id="sl-area">${opts}</select></label></div><div class="hs-btns"><a id="sl-acom" class="btn" href="https://www.apartments.com/${z0}/senior-housing/" target="_blank" rel="noopener">55+ apartments ↗</a><a class="btn alt" href="https://tulip.hhs.texas.gov/TULIP/s/ltc-provider-search" target="_blank" rel="noopener">Assisted living & nursing homes (Texas HHS) ↗</a><a class="btn alt" href="https://www.medicare.gov/care-compare/" target="_blank" rel="noopener">Nursing home star ratings (Medicare) ↗</a></div><p class="hs-note">The Texas HHS search covers every licensed assisted living, memory care and nursing home, with inspection results and whether it takes Medicaid. Visit in person before you choose.</p></div>
<div class="sl-box"><h3>Can't afford it? Help paying for senior care</h3><p class="sl-p">Texas Medicaid (STAR+PLUS) can pay for assisted living or in-home care for seniors who qualify, and HUD-subsidized senior apartments keep rent to about 30% of income. The free Aging & Disability Resource Center will walk you or your parent through it.</p><ul class="sl-help">${HELP_LINES.map(h => `<li><b>${h[3] ? `<a href="${h[3]}" target="_blank" rel="noopener">${esc(h[1])}</a>` : esc(h[1])}</b><span>${esc(h[0])} · <a href="tel:${tel(h[2])}">${esc(h[2])}</a></span></li>`).join("")}</ul></div></div>
<h3 class="dsub">Reduced-rate senior apartments</h3><div class="hs-row sl-filter"><label>County <select id="sl-county"><option value="">All counties</option>${counties.map(c => `<option>${esc(c)}</option>`).join("")}</select></label></div>
<div class="sl-grid">${SENIOR_AFF.map(card).join("")}</div>
<p class="hs-note">From HUD's subsidized and tax-credit housing databases (January 2026). "Rent based on income" means HUD-assisted units where rent is usually about 30% of income; "reduced rent" means tax-credit communities with lower rents for renters under the income limit. Most have waiting lists, so call ahead and get on several. Know a place we missed? Email us.</p></div>`;
}
const TCATS = [["all", "Everything"], ["kids", "With kids"], ["date", "Date night"], ["night", "Nightlife"], ["free", "Free"]];
const TCITIES = ["Temple", "Belton", "Salado", "Waco"];
const fmtD = d => { const x = new Date(d + "T12:00:00"); return x.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); };
const catTag = { kids: "👨‍👩‍👧 Kids", date: "❤️ Date night", night: "🌙 Nightlife", free: "Free" };
function thingsHub() {
  const evs = EV.events.slice().sort((a, b) => a.s.localeCompare(b.s) || a.e.localeCompare(b.e));
  const ev = x => `<div class="ev" data-city="${esc(x.city)}" data-cats="${x.cats.join(" ")}" data-end="${x.e}" data-start="${x.s}"><div class="ev-date"><b>${fmtD(x.s)}</b>${x.e !== x.s ? `<span>through ${fmtD(x.e)}</span>` : ""}</div><div class="ev-body"><span class="ev-city">${esc(x.city)}</span><h3>${x.url ? `<a href="${x.url}" target="_blank" rel="noopener">${esc(x.t)}</a>` : esc(x.t)}</h3><p>${esc(x.d)}</p><p class="ev-meta">🕒 ${esc(x.time)} · 📍 ${esc(x.where)}</p><div class="ev-tags">${x.cats.map(c => `<span class="tag-${c}">${catTag[c]}</span>`).join("")}</div></div></div>`;
  const spot = x => `<div class="spot" data-city="${esc(x.city)}" data-cats="${x.cats.join(" ")}"><b>${esc(x.n)}</b><p>${esc(x.d)}</p><div class="ev-tags">${x.cats.map(c => `<span class="tag-${c}">${catTag[c]}</span>`).join("")}</div><a class="spot-map" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + ", " + x.city + ", TX")}" target="_blank" rel="noopener">Map ↗</a></div>`;
  return `<div class="tdo" id="things-hub"><div class="tdo-head"><h2>The 254 weekend guide</h2><p>Temple, Belton, Salado and Waco. Updated every morning.</p></div>
<div class="tdo-filters"><div class="tdo-chips" id="tdo-cat">${TCATS.map((c, i) => `<button type="button" data-v="${c[0]}"${i ? "" : ' class="on"'}>${c[1]}</button>`).join("")}</div><div class="tdo-chips" id="tdo-city"><button type="button" data-v="all" class="on">All cities</button>${TCITIES.map(c => `<button type="button" data-v="${c}">${c}</button>`).join("")}</div></div>
<h3 class="dsub">Coming up</h3><div class="ev-list" id="ev-list">${evs.map(ev).join("")}</div><p class="tdo-empty" id="ev-empty" hidden>Nothing matches yet. Try another filter, or check back tomorrow.</p>
<h3 class="dsub">Go-to spots any weekend</h3><div class="spot-grid" id="spot-grid">${EV.spots.map(spot).join("")}</div>
<p class="hs-note">Times and prices change, so check with organizers before you go. Hosting an event in the 254? <a href="/contact/?topic=tip">Send it to us</a> and we'll add it.</p></div>`;
}
function marketDash() {
  const stat = s => `<div class="stat"><span class="lbl">${esc(s[0])}</span><b>${fmtN(s[1], s[2])}</b>${chg(s[3], s[4])}</div>`;
  const area = a => `<div class="area"><h3>${esc(a.name)}</h3><p class="sub">${esc(a.sub)} · ${esc(a.month)}</p><div class="astats">${a.stats.map(stat).join("")}</div><p class="src">Source: ${srcA(a.src)}</p></div>`;
  const T = MK.takeaways;
  return `<div class="dash" id="housing-dashboard"><div class="dash-head"><h2>254 Housing <span>Dashboard</span></h2><span class="upd">Updated ${esc(new Date(MK.updated + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }))}</span></div>
<h3 class="dsub">Today's mortgage rates</h3>${rateCards()}
<div class="calc" id="pay-calc" data-areas="${esc(JSON.stringify(MK.taxAreas))}" data-loans="${esc(JSON.stringify(MK.loans))}"><h3>What would my payment be?</h3><div class="calc-row"><label>Home price <input type="number" id="pc-price" value="${MK.calc.price}" step="5000" min="0"></label><label>Down payment % <input type="number" id="pc-down" value="${MK.calc.downPct}" step="0.5" min="0" max="100"></label><label>Rate % <input type="number" id="pc-rate" value="${MK.rates.weekly.v}" step="0.01" min="0"></label><label>Term <select id="pc-term"><option value="30">30 years</option><option value="15">15 years</option></select></label><label>Loan type <select id="pc-loan"><option value="conv">Conventional</option><option value="fha">FHA</option><option value="va">VA</option></select></label><label class="wide">City / school district <select id="pc-area">${MK.taxAreas.map((a, i) => `<option value="${i}">${esc(a.name)}</option>`).join("")}</select></label><label>Home insurance ($/yr) <input type="number" id="pc-ins" value="2000" step="100" min="0"></label><label class="chk"><input type="checkbox" id="pc-first"> First year (no homestead exemption yet)</label></div><div class="calc-break"><span>Principal & interest <b id="pc-out">—</b></span><span>+ Mortgage insurance <b id="pc-mi">$0</b></span><span>+ Property taxes <b id="pc-tax">—</b></span><span>+ Insurance <b id="pc-insm">$0</b></span><span class="tot">= Estimated monthly <b id="pc-total">—</b></span></div><p class="calc-out"><small id="pc-note"></small><small>Tax rates are each taxing unit's adopted 2026 rate from the <a href="${MK.taxSrc[0][1]}" target="_blank" rel="noopener">${esc(MK.taxSrc[0][0])}</a> and <a href="${MK.taxSrc[1][1]}" target="_blank" rel="noopener">${esc(MK.taxSrc[1][0])}</a>, plus city and district announcements; Robinson ISD, Copperas Cove ISD, Copperas Cove and Coryell County use their latest available rate. Your homestead exemption ($140,000 off school taxes, 20% off city taxes in Temple and Salado and county and college taxes in McLennan) starts the January after you file, so your first-year escrow uses the full rate. FHA adds a 1.75% upfront fee to the loan plus 0.55% a year; VA adds a funding fee (2.15% with under 5% down, first use) and has no monthly insurance; conventional loans under 20% down add an estimated PMI. HOA dues, MUD/PID taxes and escrow shortage cushions are extra. Estimate only; your lender's Loan Estimate is the real number.</small></p></div>
<div class="hsearch" id="home-search"><h3>Search homes in the 254</h3><div class="hs-row"><label>Area <select id="hs-area">${HS_AREAS.map((a, i) => `<option value="${i}">${esc(a[0])}</option>`).join("")}</select></label><div class="hs-mode" role="group" aria-label="Buy or rent"><button type="button" class="on" data-mode="buy">For sale</button><button type="button" data-mode="rent">For rent</button></div></div><div class="hs-btns"><a id="hs-realtor" class="btn" href="${hsUrl("realtor", 0, "buy")}" target="_blank" rel="noopener">Search on Realtor.com ↗</a><a id="hs-zillow" class="btn alt" href="${hsUrl("zillow", 0, "buy")}" target="_blank" rel="noopener">Search on Zillow ↗</a></div><p class="hs-note">Opens listings on Realtor.com or Zillow in a new tab. ${NAME} is not affiliated with either site.</p><script>window.HS_AREAS=${JSON.stringify(HS_AREAS)};</script></div>
${housingFinder()}
<h3 class="dsub">Local market</h3><div class="areas">${MK.local.map(area).join("")}</div>
<h3 class="dsub">National market</h3><div class="areas one"><div class="area"><p class="sub">U.S. existing homes · ${esc(MK.national.month)}</p><div class="nat">${MK.national.stats.map(stat).join("")}</div><p class="src">Source: ${srcA(MK.national.src)}</p></div></div>
<h3 class="dsub">What it means for you</h3><div class="takes"><div><b>Buying</b><p>${esc(T.buyers)}</p></div><div><b>Selling</b><p>${esc(T.sellers)}</p></div><div><b>Own a home</b><p>${esc(T.owners)}</p></div></div>
<p class="disc">General information, not financial advice. Rates are national averages for top-tier borrowers; your rate depends on credit, down payment and loan type. Talk with a lender or Realtor about your situation.</p></div>
<h2 class="list-head">Housing, land & development <span>news</span></h2>`;
}

// ---------- helpers ----------
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = h => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const fmt = d => { const [y, m, dd] = d.split("-").map(Number); return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }); };
const iso = d => d + "T06:00:00-06:00";
const catLabel = k => SEC[k] ? SEC[k].short : k;
const secUrl = k => "/" + k + "/";
const abs = u => SITE + u;
const ld = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\x5cu003c") + "</script>";
const ORG = { "@type": "NewsMediaOrganization", "@id": SITE + "/#org", name: NAME, url: SITE + "/", logo: { "@type": "ImageObject", url: SITE + "/assets/logo.webp", width: 150, height: 150 }, sameAs: [SOC.facebook, SOC.instagram, SOC.youtube, SOC.tiktok], areaServed: ["Waco, TX", "Temple, TX", "Killeen, TX", "Belton, TX", "Bell County, TX", "McLennan County, TX", "Coryell County, TX"], foundingLocation: "Temple, TX", publishingPrinciples: SITE + "/standards/", correctionsPolicy: SITE + "/standards/#corrections", email: "jake.ruse@254txinsider.com" };
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&family=Oswald:wght@500;700&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet">';

// ---------- Search titles and descriptions: keep within what Google shows ----------
const TITLE_SHORT = { "/top-companies/": "Top 254 Companies in the 254: Central Texas Business List", "/local-government/": "Who Runs the 254: Mayors, Councils & County Judges", "/churches/": "Churches in Temple, Killeen, Belton & Waco: Service Times", "/daily-bible/": "Daily Bible Reading, Meaning & Prayer", "/swimming/": "Pools & Swimming in Temple, Killeen, Waco: Indoor Pools, Beaches", "/christmas-lights/": "Christmas Lights & Holiday Events in Temple, Killeen, Waco 2026", "/youth-sports/": "Youth Sports Fields & Leagues in Temple, Waco, Killeen", "/parks/": "Splash Pads & Playgrounds in Temple, Belton, Killeen, Waco", "/arts/": "Theater & Live Music in Temple, Killeen, Belton & Waco", "/holiday-hours/": `${HP.holiday.name} Hours: Trash Pickup & Closures in the 254`, "/food-help/": "Free Meals & Food Pantries in Temple, Killeen & Waco", "/city-services/": "Police Non-Emergency, Water & Trash Numbers in the 254", "/child-care/": "Daycare & Child Care Centers in Temple, Killeen, Waco", "/stay/": "Hotels in Waco, Temple, Killeen & Salado: Where to Stay", "/trails/": "Best Hiking Trails in Temple, Belton, Waco & Killeen", "/golf/": "Golf Courses in Temple, Killeen, Salado & Waco", "/sip-the-254/": "Wineries & Wine Bars in Salado, Temple & Waco", "/traffic/": "Central Texas Traffic: I-35, I-14 & Road Closures", "/weather/": "Central Texas Weather: Temple, Killeen & Waco Radar", "/build/": "Commercial Contractors & Projects in Central Texas", "/scoreboard/": "254 Scoreboard: Central Texas High School Scores", "/home-pros/": "254 Home Pros: Local AC, Plumbing & Roofing Pros", "/advertise/": "Advertise on 254 Texas Insider: Local Sponsorships", "/about/": "About 254 Texas Insider: Central Texas Local News" };
const SUFFIX = " | " + NAME;
const seoTitle = o => { if (TITLE_SHORT[o.url]) return TITLE_SHORT[o.url] + (TITLE_SHORT[o.url].length + SUFFIX.length <= 65 ? SUFFIX : "");
  let t = String(o.title); if (t.length > 65 && t.endsWith(SUFFIX)) t = t.slice(0, -SUFFIX.length);
  if (t.length > 65) t = t.replace("Scores, Schedule and Playoffs", "Scores & Schedule");
  if (t.length > 65 && String(o.url).startsWith("/coming-to-the-254/")) { t = t.replace(", TX: ", ": ").replace(/(: [^,]+),.*$/, "$1"); if (t.length > 65) t = t.split(": ")[0]; if (t.length > 65) t = t.slice(0, t.lastIndexOf(" ", 64)); }
  return t; };
const seoDesc = o => { let d = String(o.desc || "").replace(/\s+/g, " ").trim();
  if (d.length > 160) { const cut = d.slice(0, 160), end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? ")); d = end > 90 ? cut.slice(0, end + 1) : cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "") + "…"; }
  else if (d.length < 70 && o.type === "article") d = (d ? d.replace(/\.?$/, ". ") : "") + "Central Texas local news from " + NAME + ".";
  return d; };
function head(o) {
  const img = o.ogImage ? abs(o.ogImage) : o.image ? abs(o.image) : SITE + "/assets/logo.webp";
  return `<!DOCTYPE html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(seoTitle(o))}</title>
<meta name="description" content="${esc(seoDesc(o))}">
<link rel="canonical" href="${abs(o.url)}">
<meta name="robots" content="${o.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">
<meta name="theme-color" content="#0f2340">
<meta name="geo.region" content="US-TX">
<meta name="geo.placename" content="Temple, Texas">
<meta property="og:site_name" content="${NAME}">
<meta property="og:locale" content="en_US">
<meta property="og:type" content="${o.type || "website"}">
<meta property="og:title" content="${esc(o.ogTitle || o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${abs(o.url)}">
<meta property="og:image" content="${img}">
${o.ogImage ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:type" content="image/jpeg">\n' : o.image ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="675">\n' : ""}<meta property="og:image:alt" content="${esc(o.ogTitle || o.title)}">
<meta name="twitter:card" content="${o.image ? "summary_large_image" : "summary"}">
<meta name="twitter:title" content="${esc(o.ogTitle || o.title)}">
<meta name="twitter:description" content="${esc(o.desc)}">
<meta name="twitter:image" content="${img}">
${o.extraMeta || ""}<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/icon-144.png" type="image/png" sizes="144x144">
<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
<link rel="alternate" type="application/rss+xml" title="${NAME}" href="${SITE}/rss.xml">
${o.preload ? `<link rel="preload" as="image" href="${o.preload}">\n` : ""}${FONTS}
<link rel="stylesheet" href="/assets/styles.css">
<script src="/assets/main.js" defer></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-TK59H04YNZ"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","G-TK59H04YNZ");</script>
${(o.ld || []).map(ld).join("\n")}
</head>
<body>
`;
}

function header(active) {
  const moreOn = !NAV_MAIN.includes(active) && active && active !== "home-pros" && active !== "build";
  const nav = NAV_MAIN.map(k => SECTIONS.find(x => x[0] === k)).map(s => `<a href="${secUrl(s[0])}"${s[0] === active ? ' class="active" aria-current="page"' : ""}>${s[1]}</a>`).join("") + `<details class="nav-more"><summary${moreOn ? ' class="active"' : ""}>More ▾</summary><div class="nav-drop">${NAV_GROUPS.map(g => `<div class="nav-grp"><b>${g[0]}</b>${g[1].map(m => `<a href="${m[1]}">${m[0]}</a>`).join("")}</div>`).join("")}</div></details>`;
  return `<div class="topbar"><div class="wrap"><span><span id="today">Central Texas</span><span class="tagline"> &nbsp;·&nbsp; </span><span class="top-cities">${CITIES.map(c => `<a href="${c.url}">${c.name}</a>`).join("")}</span></span><span class="socials"><a class="top-search" href="/search/" aria-label="Search">🔍 Search</a>${social()}</span></div></div>
<header class="site-header"><div class="wrap"><a class="brand" href="/" aria-label="${NAME} home"><img src="/assets/logo.webp" alt="${NAME} logo" width="64" height="64"><span class="brand-text"><strong>${NAME}</strong><span>${TAG}</span></span></a><span class="hdr-right"><a class="hdr-lead" href="/build/">Commercial Projects</a><a class="hdr-search" href="/search/" aria-label="Search">🔍</a><a class="btn" href="/#newsletter">Subscribe Free</a></span></div></header>
${breakingBar()}<div class="wx-banner" id="wx-banner" hidden></div>
<nav class="secnav" aria-label="Sections"><div class="wrap">${nav}<a class="nav-lead${active === "build" ? ' active" aria-current="page' : ""}" href="/build/">Commercial Projects</a></div></nav>
`;
}
function social() { return `<a href="${SOC.tiktok}" target="_blank" rel="noopener">TikTok</a><a href="${SOC.instagram}" target="_blank" rel="noopener">Instagram</a><a href="${SOC.facebook}" target="_blank" rel="noopener">Facebook</a><a href="${SOC.youtube}" target="_blank" rel="noopener">YouTube</a>`; }
function footer() {
  const secs = SECTIONS.filter(s => !CUT_CATS.includes(s[0])).map(s => `<a href="${secUrl(s[0])}">${s[2]}</a>`).join("");
  return `<footer class="site-footer"><div class="wrap"><div class="cols">
<div data-nosnippet><h2 class="fh">${NAME}</h2><p>Independent news for the 254: business, growth, real estate, government, schools, sports and things to do across Waco, Temple, Killeen and Belton.</p><a class="btn" href="/#newsletter" style="display:inline-block;margin-top:8px;color:#fff">Join free</a></div>
<div><h2 class="fh">Sections</h2>${secs}</div>
<div><h2 class="fh">Company</h2><a href="/about/">About Us</a><a href="/standards/">Editorial Standards</a><a href="/search/">Search</a><a href="/coming-to-the-254/">Coming to the 254</a><a href="/development-tracker/">Bell County Development Tracker</a><a href="/build/">Commercial Build &amp; Facilities</a><a href="/advertise/">Advertise With Us</a><a href="/contact/">Contact Us / News Tips</a><a href="/contact/?topic=podcast">Be on the Podcast</a><a href="/privacy/">Privacy Policy</a><a href="/rss.xml">RSS Feed</a><a href="/sitemap.xml">Sitemap</a></div>
<div><h2 class="fh">Cities</h2>${CITIES.map(c => `<a href="${c.url}">${c.name}</a>`).join("")}<h2 class="fh" style="margin-top:14px">Follow</h2>${social()}</div>
</div><div class="legal"><span>© ${new Date().getFullYear()} ${NAME}. All rights reserved.</span><span class="site-views" data-site-views hidden></span><span>Our stories credit and link to the original reporting.</span></div></div></footer>
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "26476228705c41e6b5dc9649272e0daa"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}
// ---------- Structured reporting (The Story, The Numbers, The Location, The Timeline, Why It Matters, What's Next, The Record) ----------
const isReport = s => !!(s.numbers || s.timeline || s.loc || s.why || s.next);
const rpHead = (n, t) => `<h2 class="rp-h"><span class="rp-n">${n}</span>${t}</h2>`;
const rpNumbers = s => s.numbers && s.numbers.length ? `<section class="rp-numbers" aria-label="The numbers"><h2 class="rp-h rp-h-sm">The Numbers</h2><div class="rp-stats">${s.numbers.map(n => `<div><b${n[0].length > 9 ? ' class="sm"' : ""}>${esc(n[0])}</b><span>${esc(n[1])}</span></div>`).join("")}</div></section>` : "";
const rpLoc = s => { const l = [].concat(s.loc || []); if (!l.length) return "";
  return `<section class="rp-sec">${rpHead("", "The Location")}<div class="rp-maps${l.length > 1 ? " two" : ""}">${l.map(x => `<figure class="rp-map"><iframe title="Map: ${esc(x.label)}" src="https://www.google.com/maps?q=${encodeURIComponent(x.addr)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe><figcaption><b>${esc(x.label)}</b> ${esc(x.addr)} · <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.addr)}" target="_blank" rel="noopener">Open in Maps ↗</a></figcaption></figure>`).join("")}</div></section>`; };
const rpTimeline = s => s.timeline && s.timeline.length ? `<section class="rp-sec">${rpHead("", "The Timeline")}<ol class="rp-tl">${s.timeline.map(t => `<li class="${t[0] > new Date().toISOString().slice(0, 10) ? "rp-future" : ""}"><time datetime="${t[0]}">${fmt(t[0])}</time><span>${esc(t[1])}</span></li>`).join("")}</ol><p class="rp-note">Future dates are scheduled, not guaranteed. Filing dates often change.</p></section>` : "";
const rpText = (t, x) => x ? `<section class="rp-sec">${rpHead("", t)}<p>${x}</p></section>` : "";
const figCap = s => { const a = s.artInfo; if (!a) return "";
  if (a.kind === "illustration") return `<figcaption class="fig-cap"><span class="fig-tag">AI-generated illustration</span> Made for ${esc(NAME)} with an AI image tool. Conceptual: not a photograph or an official project rendering.</figcaption>`;
  if (a.kind === "jake-drawing" && a.dkind === "concept") return `<figcaption class="fig-cap"><span class="fig-tag">AI-generated artist's concept</span> Made by ${esc(NAME)} with an AI image tool. The project is not built yet: this is not the actual building or finished site, and not a photograph.</figcaption>`;
  if (a.kind === "jake-drawing" && a.dkind === "generic") return `<figcaption class="fig-cap"><span class="fig-tag">AI-generated illustration</span> Made by ${esc(NAME)} with an AI image tool. Representative scene: it does not show this specific site or business, and is not a photograph.</figcaption>`;
  if (a.kind === "jake-drawing") return `<figcaption class="fig-cap"><span class="fig-tag">AI-generated illustration</span> Made by ${esc(NAME)} with an AI image tool, based on the real place. Signs and details may differ from the real site. Not a photograph.</figcaption>`;
  if (a.kind === "ai-engraving" && a.lib) return `<figcaption class="fig-cap"><span class="fig-tag">AI-generated illustration</span> Representative illustration of the subject, made with an AI image tool and engraved by ${esc(NAME)}. It does not depict this specific event, place or people.</figcaption>`;
  if (a.kind === "ai-engraving") return `<figcaption class="fig-cap"><span class="fig-tag">AI-generated illustration</span> Made with an AI image tool and engraved by ${esc(NAME)}. Conceptual: not a photograph or an official project rendering.</figcaption>`;
  if (a.kind === "photo-engraving") return `<figcaption class="fig-cap"><span class="fig-tag">Engraved illustration</span> By ${esc(NAME)}, adapted from a ${a.via && !/wikimedia/i.test(a.via) ? esc(a.via) + " " : "file "}photo by ${a.page ? `<a href="${a.page}" target="_blank" rel="noopener">${esc(a.by || "a photographer")}</a>` : esc(a.by || "a photographer")}${a.lic ? ` (${a.licUrl ? `<a href="${a.licUrl}" target="_blank" rel="noopener">${esc(a.lic)}</a>` : esc(a.lic)})` : ""}. Not a current photograph of the project.</figcaption>`;
  if (a.kind === "engraving" || a.kind === "graphic") return `<figcaption class="fig-cap"><span class="fig-tag">Editorial illustration</span> Drawn by ${esc(NAME)}. Conceptual: not a photograph or an official project rendering.</figcaption>`;
  if (a.kind === "photo") return `<figcaption class="fig-cap">Photo: ${a.page ? `<a href="${a.page}" target="_blank" rel="noopener">${esc(a.by || "file photo")}</a>` : esc(a.by || "file photo")}${a.lic ? ` / ${a.licUrl ? `<a href="${a.licUrl}" target="_blank" rel="noopener">${esc(a.lic)}</a>` : esc(a.lic)}` : ""}${a.via ? ` via ${esc(a.via)}` : ""}. File photo.</figcaption>`;
  return ""; };
const art = (s, cls, eager) => { if (!s.art) return ""; const big = cls === "hero-img" || cls === "lead-img" || cls === "city-lead-img"; const src = big ? s.art : (s.thumb || s.art); return `<img class="${cls}" src="${src}"${big && s.thumb && s.thumb !== s.art ? ` srcset="${s.thumb} 600w, ${s.art} 1200w" sizes="(max-width: 640px) 100vw, 760px"` : ""} alt="${esc(s.title)}" width="${src === s.art ? 1200 : 600}" height="${src === s.art ? 675 : 338}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`; };
// The 254 Ledger: weekly letter on the Central Texas economy (series:"ledger", no:N)
const LEDGER = () => ALL.filter(s => s.series === "ledger").sort((a, b) => (b.no || 0) - (a.no || 0));
const LEDGER_SIGNOFF = `<p class="lg-signoff"><b>The 254 Ledger.</b> Follow the capital. Understand the industry. Study the people. Identify the constraints. Document the opportunities.<br><span>An independent publication of 254 Texas Insider.</span></p>`;
const LEDGER_SIGNUP = `<div class="lg-signup"><p class="lg-k">The 254 Ledger · every Thursday</p><h3>Get the Ledger in your inbox</h3><form name="newsletter" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/"><input type="hidden" name="form-name" value="newsletter"><input type="hidden" name="source" value="ledger"><p hidden><label>Leave blank <input name="bot-field"></label></p><input type="email" name="email" placeholder="you@company.com" required aria-label="Email address"><button class="btn" type="submit">Subscribe free</button></form></div>`;
const ledgerAuthor = a => Object.assign({}, a, { title: a.ledgerTitle || a.title, bio: a.ledgerBio || a.bio });
const pageAuthor = a => Object.assign({}, a, { title: a.ledgerTitle || a.title, bio: a.pageBio || a.ledgerBio || a.bio });
const LEDGER_FOOT = s => LEDGER_SIGNOFF + (authorOf(s) ? `<h2 class="lg-h">About the author</h2>` + authorBox(ledgerAuthor(authorOf(s))) : "") + LEDGER_SIGNUP + `<p class="lg-more"><a href="/letters/">All issues of The 254 Ledger →</a></p>`;
function row(s, noDek, pic) {
  return `<a class="row${pic && s.art ? " pic" : ""}" href="${s.url}">${pic === "top" ? art(s, "row-top") : ""}<span class="row-txt"><span class="cat">${esc(catLabel(s.cat))}</span><h3>${esc(s.hed || (s.title.length > 70 && s.seo) || s.title)}</h3>${noDek ? "" : `<p>${esc(s.dek)}</p>`}<time datetime="${s.date}">${fmt(s.date)}${s.city ? " · " + esc(s.city) : ""}</time></span>${pic === "side" ? art(s, "row-side") : ""}</a>`;
}
const TICKER = `<div class="ticker"><div class="tradingview-widget-container"><div class="tradingview-widget-container__widget"></div>
<script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js" async>
{"symbols":[{"proName":"FOREXCOM:SPXUSD","title":"S&P 500"},{"proName":"FOREXCOM:NSXUSD","title":"Nasdaq 100"},{"proName":"FOREXCOM:DJI","title":"Dow 30"},{"proName":"TVC:USOIL","title":"WTI Crude"},{"proName":"TVC:GOLD","title":"Gold"},{"proName":"TVC:SILVER","title":"Silver"},{"proName":"BITSTAMP:BTCUSD","title":"Bitcoin"}],"showSymbolLogo":false,"colorTheme":"light","isTransparent":true,"displayMode":"adaptive","locale":"en"}
</script></div></div>
`;
const MARKET_WIDGET = `<div class="tradingview-widget-container market-widget"><div class="tradingview-widget-container__widget"></div>
<script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-market-quotes.js" async>
{"width":"100%","height":460,"colorTheme":"light","isTransparent":true,"locale":"en","symbolsGroups":[{"name":"Indices","symbols":[{"name":"FOREXCOM:SPXUSD","displayName":"S&P 500"},{"name":"FOREXCOM:NSXUSD","displayName":"Nasdaq 100"},{"name":"FOREXCOM:DJI","displayName":"Dow 30"}]},{"name":"Commodities & Crypto","symbols":[{"name":"TVC:USOIL","displayName":"WTI Crude"},{"name":"TVC:GOLD","displayName":"Gold"},{"name":"TVC:SILVER","displayName":"Silver"},{"name":"BITSTAMP:BTCUSD","displayName":"Bitcoin"}]}]}
</script></div>
`;
const SIGNUP = (h = "h2") => `<section class="block" id="newsletter"><div class="wrap"><div class="signup">
<div><span class="kicker navy">Free weekly newsletter</span><${h}>Get The Pulse of the 254</${h}><p>The week's Central Texas business, growth and government news in one email. No spam. Unsubscribe anytime.</p></div>
<form name="newsletter" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/">
<input type="hidden" name="form-name" value="newsletter"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<input type="email" name="email" placeholder="you@email.com" required aria-label="Email address"><button class="btn" type="submit">Subscribe Free</button>
</form></div></div></section>
`;
const WATCH = `<section class="block"><div class="wrap"><div class="media">
<div class="media-card"><span class="kicker">Daily Videos</span><h2>Central Texas news in 60 seconds</h2><p>Quick-hit business and development updates on TikTok, Instagram and Facebook.</p><div class="btn-row"><a class="btn" href="${SOC.tiktok}" target="_blank" rel="noopener">TikTok</a><a class="btn navy" href="${SOC.instagram}" target="_blank" rel="noopener">Instagram</a><a class="btn navy" href="${SOC.facebook}" target="_blank" rel="noopener">Facebook</a></div></div>
<div class="media-card"><span class="kicker navy">Podcast</span><h2>The 254 Texas Insider Podcast</h2><p>Conversations with the business owners, builders and leaders shaping Central Texas.</p><div class="btn-row"><a class="btn" href="/contact/?topic=podcast">Be a guest</a></div></div>
</div></div></section>
`;
const crumbsLd = list => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: abs(c[1]) })) });
const crumbsHtml = list => `<nav class="crumbs" aria-label="Breadcrumb">${list.map((c, i) => i < list.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a>` : `<span>${esc(c[0])}</span>`).join(" › ")}</nav>`;

// ---------- pages ----------
const pages = {};
// home
{
  const tops = ALL.filter(s => s.top), lead = tops.find(s => s.art) || tops[0], rest = tops.filter(s => s !== lead).slice(0, 4);
  const mods = ["business", "growth", "real-estate", "markets", "government"].map(k => {
    const list = inCat(k).slice(0, 3); if (!list.length) return "";
    return `<div class="module"><h2><a href="${secUrl(k)}">${esc(SEC[k].name)}</a></h2>${list.map((s, i) => row(s, true, i === 0 ? "top" : null)).join("")}<a class="more" href="${secUrl(k)}">More ${esc(SEC[k].short)} →</a></div>`;
  }).join("");
  pages["index.html"] = head({
    title: `${NAME} | Central Texas Business Journal`, ogTitle: `${NAME}: ${TAG}`, desc: DESC, url: "/", preload: lead.art,
    ld: [{ "@context": "https://schema.org", "@graph": [ORG, { "@type": "WebSite", "@id": SITE + "/#website", url: SITE + "/", name: NAME, alternateName: ["254 TX Insider", "254txinsider.com"], description: DESC, publisher: { "@id": SITE + "/#org" }, inLanguage: "en-US" },
      { "@type": "ItemList", name: "Top stories", itemListElement: ALL.slice(0, 10).map((s, i) => ({ "@type": "ListItem", position: i + 1, url: abs(s.url), name: s.title })) }] }]
  }) + header(null) + TICKER + `<main>
<section class="home-hero"><div class="wrap"><div class="masthead"><p class="mh-est">Established 2026</p><h1 class="mh-title">254 Texas Insider</h1><p class="mh-tag">The Pulse of the 254</p><div class="mh-sub"><span id="mh-date">Central Texas</span><span>The Illustrated Chronicle of Central Texas</span><span>Waco · Temple · Killeen · Belton</span></div></div>
<p class="home-lede">Independent news for Central Texas: business, growth, real estate, government, schools, sports and things to do across the 254, with stories built from public records.</p>
<div class="top-grid"><a class="lead" href="${lead.url}">${art(lead, "lead-img", true)}<span class="cat">${esc(catLabel(lead.cat))}</span><h2>${esc(lead.hed || (lead.title.length > 70 && lead.seo) || lead.title)}</h2><p>${esc(lead.dek)}</p><time datetime="${lead.date}">${fmt(lead.date)} · ${esc(lead.city)}</time></a>
<div class="rows">${rest.map(s => row(s, true, "side")).join("")}</div></div>${LEDGER().length ? (x => `<a class="lg-home" href="${x.url}">${x.thumb ? `<img src="${x.thumb}" alt="" width="600" height="338" loading="lazy">` : ""}<span><span class="lg-k">The 254 Ledger · No. ${x.no} · This week</span><b>${esc(x.title.replace(/^The 254 Ledger, No\. \d+: /, ""))}</b><span class="lg-d">${esc(x.dek)}</span><span class="lg-by">By Jake Ruse →</span></span></a>`)(LEDGER()[0]) : ""}</div></section>
<section class="block"><div class="wrap"><div class="home-pros-row">${COMING_PROMO}${BUILD_PROMO}</div>${GP_STRIP}</div></section>
<section class="block"><div class="wrap"><div class="section-head"><h2>Latest <span>News</span></h2><a href="/latest/">All latest →</a></div><div class="rows two">${ALL.slice(0, 8).map(s => row(s, false, "side")).join("")}</div></div></section>
${SIGNUP()}<section class="block"><div class="wrap"><div class="modules">${mods}</div></div></section>
${WATCH}</main>
` + footer();
}
// ---------- 254 Build & Facilities (commercial lead hub) ----------
const TRADES = [["HVAC & Mechanical", "❄️"], ["Plumbing", "🚰"], ["Electrical", "⚡"], ["Roofing", "🏠"], ["General Contractor", "🏗️"], ["Controls & Building Automation", "🎛️"], ["Fire Protection & Life Safety", "🧯"], ["Concrete & Site Work", "🚧"], ["Paving & Parking Lots", "🅿️"], ["Generators & Backup Power", "🔋"], ["Low Voltage, Security & Access", "🔐"], ["Commercial Cleaning & Janitorial", "🧽"], ["Landscaping & Grounds", "🌳"], ["Architecture & Engineering", "📐"], ["Commercial Real Estate & Leasing", "🏢"], ["Equipment & Supply", "🧰"]];
const BIDS = [
  ["City of Temple", "Purchasing: current bids and how to register", "https://www.templetx.gov/departments/city_departments/purchasing/"],
  ["City of Killeen", "Purchasing (bids posted on OpenGov)", "https://killeentexas.gov/414/Purchasing"],
  ["City of Waco", "Open bid opportunities", "https://www.waco-texas.com/Departments/Purchasing/Open-Bid-Opportunities"],
  ["City of Belton", "Bid postings", "https://www.beltontexas.gov/government/city_clerk/bid_postings/"],
  ["Killeen ISD", "Doing business with KISD (bids on IonWave)", "https://tx02205734.schoolwires.net/Page/17312"],
  ["State of Texas", "Electronic State Business Daily (state agency, TxDOT and university bids)", "https://www.txsmartbuy.com/esbd"],
  ["TDLR (TABS)", "Search commercial projects registered with the state by city, owner or designer", "https://tdlr.texas.gov/TABS/Search"]
];
function buildHub() {
  const needs = TRADES.map(t => t[0]);
  const projects = ALL.filter(s => s.cat === "growth" || (s.also || []).includes("real-estate") || (s.cat === "business" && /build|construct|develop|plant|facility|expan|warehouse|data center|groundbreak/i.test(s.title))).slice(0, 8);
  return `<div class="page-hero bld-hero"><div class="wrap"><span class="kicker">Commercial</span><h1>254 Build <span>&amp; Facilities</span></h1><p>The Central Texas hub for commercial buildings: who's building what, open public bids, and local commercial pros for HVAC, plumbing, electrical, roofing, construction and everything in between.</p><div class="btn-row"><a class="btn" href="#request">Request help with a project</a><a class="btn ghost" href="#vendors">I'm a vendor</a></div></div></div>
<section class="block"><div class="wrap">
<div class="bld-grid"><div class="bld-main">
<form class="pros-form bld-form" id="request" name="project-request" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/"><input type="hidden" name="form-name" value="project-request"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<h2>Get help with a commercial project</h2><p class="bld-sub">Facility managers, owners, developers and property managers: tell us what you need and we'll connect you with vetted local commercial pros. Free, no obligation.</p>
<div class="pf-row"><label>Your name <input name="name" required></label><label>Company / building <input name="company" required></label><label>Your role <select name="role"><option>Facility manager</option><option>Owner</option><option>Developer</option><option>Property manager</option><option>General contractor</option><option>Other</option></select></label>
<label>Building type <select name="building_type"><option>Office</option><option>Retail / restaurant</option><option>Industrial / warehouse</option><option>Healthcare</option><option>School / church</option><option>Multifamily</option><option>Hotel</option><option>Government</option><option>Data center</option><option>Other</option></select></label><label>City <select name="city"><option>Temple</option><option>Belton</option><option>Killeen</option><option>Harker Heights</option><option>Copperas Cove</option><option>Waco</option><option>Hewitt / Woodway</option><option>Salado</option><option>Gatesville</option><option>Lampasas</option><option>Other 254</option></select></label><label>Timeline <select name="timeline"><option>Emergency / ASAP</option><option>Within 30 days</option><option>1-3 months</option><option>3-12 months</option><option>Planning / budgeting</option></select></label></div>
<fieldset class="bld-needs"><legend>What do you need? (pick all that apply)</legend>${needs.map(n => `<label><input type="checkbox" name="needs[]" value="${esc(n)}"> ${esc(n)}</label>`).join("")}</fieldset>
<div class="pf-row"><label>Approx. size <input name="size" placeholder="sq ft or # of units (optional)"></label><label>Phone <input name="phone" type="tel"></label><label>Email <input name="email" type="email" required></label></div>
<label class="pf-msg">Project details <textarea name="details" rows="4" placeholder="Replace two rooftop units, new restaurant buildout, roof leak, preventive maintenance contract..."></textarea></label>
<label class="bld-consent"><input type="checkbox" name="consent" value="yes" required> OK to share my request with up to 3 vetted local partners in the trades I picked so they can contact me.</label>
<button class="btn" type="submit">Send my request</button><p class="hs-note">For a true emergency (gas smell, flooding, no power), call 911 or your utility first. ${NAME} is not a contractor and does not perform work; partners are independent businesses.</p></form>

<div class="pros" id="vendors"><div class="pros-head"><h2>Featured Commercial Pros</h2><span>Founding spots open</span></div>
<p class="pros-sub">One featured spot per trade. Featured partners get first look at project requests in their trade from 254 facility managers, owners and developers, plus placement here and in our business coverage.</p>
<div class="pros-grid">${TRADES.map(t => `<div class="pro-slot"><span class="pro-ico">${t[1]}</span><b>${esc(t[0])}</b><span>Your company here</span><a class="btn" href="#vendor-form" data-trade="${esc(t[0])}">Claim this spot</a></div>`).join("")}</div>
<form class="pros-form" id="vendor-form" name="vendor" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/"><input type="hidden" name="form-name" value="vendor"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<h3>Vendors, contractors and suppliers: get in front of 254 buyers</h3><div class="pf-row"><label>Your name <input name="name" required></label><label>Company <input name="company" required></label><label>Trade <select name="trade" id="vf-trade">${needs.concat(["Other"]).map(c => `<option>${esc(c)}</option>`).join("")}</select></label><label>Interested in <select name="interest"><option>Featured trade spot (project requests)</option><option>Sponsoring 254 Build &amp; Facilities</option><option>Advertising in business news</option><option>Just get me on the vendor list</option></select></label><label>Phone <input name="phone" type="tel"></label><label>Email <input name="email" type="email" required></label></div>
<div class="pf-row"><label>Website <input name="website" placeholder="optional"></label><label>Cities you serve <input name="cities" placeholder="Temple, Killeen, Waco..."></label><label>Licensed / insured? <select name="licensed"><option>Yes</option><option>In progress</option><option>Not required for my trade</option></select></label></div>
<label class="pf-msg">Anything else? <textarea name="message" rows="3" placeholder="Specialties, brands you carry, project size you like..."></textarea></label><button class="btn" type="submit">Send, we'll call you</button><p class="hs-note">Featured listings are marked "Sponsored." ${NAME} does not endorse any business.</p></form></div>
</div>
<aside class="bld-side">
<div class="bld-box"><h3>254 Bid Board</h3><p>Where local governments post commercial work. Check these weekly.</p><ul>${BIDS.map(b => `<li><a href="${b[2]}" target="_blank" rel="noopener"><b>${esc(b[0])}</b> ${esc(b[1])} ↗</a></li>`).join("")}</ul></div>
<div class="bld-box"><h3>Facility manager toolkit</h3><ul>
<li><b>Utility rebates.</b> If your building is on Oncor's lines, high-efficiency HVAC can qualify for <a href="https://www.oncor.com/takealoadofftexas/pages/commercial-midstream" target="_blank" rel="noopener">instant discounts through participating distributors</a>, and rural sites have a <a href="https://www.oncor.com/content/oncorwww/talot/en/home/business/rural.html" target="_blank" rel="noopener">separate program</a>. Ask your contractor to price it in.</li>
<li><b>Refrigerant changes.</b> New HVAC equipment has moved to lower-GWP refrigerants (like R-454B and R-32), and EPA updated its rules again in 2026. Existing systems can keep running. Before you replace or repair, ask your contractor which refrigerant and dates apply. <a href="https://www.epa.gov/climate-hfcs-reduction/regulatory-actions-technology-transitions" target="_blank" rel="noopener">EPA rule updates</a></li>
<li><b>Accessibility (TDLR).</b> Commercial projects of $50,000 or more generally must be registered with the state for accessibility review. <a href="https://www.tdlr.texas.gov/ab/" target="_blank" rel="noopener">TDLR program</a></li>
<li><b>Planning a replacement?</b> Get at least two quotes, ask for equipment lead times in writing, and budget for the crane, curb adapters and controls, not just the unit.</li></ul></div>
</aside></div>
${projects.length ? `<h2 class="list-head">What's being <span>built</span></h2><div class="rows two">${projects.map(s => row(s, false, "side")).join("")}</div><p class="src"><a href="/growth/">All growth news →</a></p>` : ""}${GROWTH_PARTNER("Bell County", true)}
${faqHtml("Common <span>questions</span>", BUILD_FAQ)}
</div></section>`;
}
// sections
SECTIONS.forEach(([k]) => {
  const sec = SEC[k], list = k === "latest" ? ALL : inSec(k), url = secUrl(k);
  const body = (k === "podcast" ? ptStrip(PPL.filter(p => p.kind === "guest"), "Our Guests") : "") + (list.length ? `<div class="rows">${list.map(s => row(s, false, "side")).join("")}</div>` :
    `<p class="empty">${k === "podcast" ? 'New episodes are on the way. Want to be a guest? <a href="/contact/?topic=podcast">Pitch us</a>.' : 'Stories are on the way. Have a tip? <a href="/contact/">Send it in</a>.'}</p>`);
  const crumbs = [["Home", "/"], [sec.name, url]];
  pages[k + "/index.html"] = head({
    title: `${sec.name} | Central Texas News | ${NAME}`, ogTitle: `${sec.name} | ${NAME}`, desc: sec.desc, url, noindex: !list.length,
    ld: [crumbsLd(crumbs), { "@context": "https://schema.org", "@type": "CollectionPage", name: sec.name, description: sec.desc, url: abs(url), isPartOf: { "@id": SITE + "/#website" },
      mainEntity: { "@type": "ItemList", itemListElement: list.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: abs(s.url), name: s.title })) } }].concat(k === "real-estate" ? [faqLd(TAX_FAQ)] : [])
  }) + header(k) + (k === "markets" ? TICKER : "") + `<main><div class="page-hero"><div class="wrap">${crumbsHtml(crumbs)}<h1>${esc(sec.name)}</h1><p>${esc(sec.desc)}</p></div></div>
<section class="block"><div class="wrap narrow">${k === "markets" ? marketsTop() : ""}${k === "real-estate" ? marketDash() + faqHtml("Property tax <span>questions</span>", TAX_FAQ) : ""}${k === "things-to-do" ? thingsHub() : ""}${k === "sports" ? scoreboard(true) + SPORTS_SPONSOR("Central Texas", "Sports &amp; Community presented by: your business here") : ""}${k === "growth" ? GROWTH_PARTNER("Bell County", true) : ""}${k === "real-estate" ? GROWTH_PARTNER("Bell County", false) : ""}${k === "business" || k === "growth" ? COMING_PROMO + TOPCO_PROMO + BUILD_PROMO : ""}${k === "things-to-do" ? SIP_PROMO : ""}${k === "things-to-do" || k === "sports" ? GOLF_PROMO : ""}${k === "things-to-do" ? TRAILS_PROMO : ""}${k === "sports" || k === "things-to-do" ? YS_PROMO : ""}${k === "things-to-do" ? HOLIDAY_PROMO + HELP_PROMO + SV_PROMO + VISIT_PROMO + ARTS_PROMO + PARKS_PROMO + LOCAL_PROMO + STAY_PROMO + RN_PROMO : ""}${k === "education" ? SCHOOL_PROMO + DC_PROMO + FH_PROMO : ""}${k === "business" ? JOBS_PROMO : ""}${k === "government" || k === "we-the-people" ? GOV_PROMO : ""}${k === "real-estate" ? FH_PROMO : ""}${k === "things-to-do" || k === "real-estate" ? CHURCH_PROMO : ""}${k === "things-to-do" || k === "real-estate" ? COMING_PROMO : ""}${body}${k === "sports" ? SPORTS_SPONSOR_FORM : ""}</div></section>
${SIGNUP()}</main>
` + footer();
});
// articles
ALL.forEach(s => {
  const sec = SEC[s.cat], crumbs = [["Home", "/"], [sec.name, secUrl(s.cat)], [s.title, s.url]];
  let more = ALL.filter(x => x.cat === s.cat && x.id !== s.id).slice(0, 3);
  if (more.length < 3) more = more.concat(ALL.filter(x => x.cat !== s.cat && x.id !== s.id).slice(0, 3 - more.length));
  const words = strip(s.body.join(" ")).split(" ").length;
  const tags = [s.city, "Central Texas", sec.name].filter(Boolean);
  const src = (s.sources || []).map(x => `<li><a href="${x[1]}" target="_blank" rel="noopener">${esc(x[0])}</a>${x[2] === "record" ? ' <span class="src-tag">Public record</span>' : ""}</li>`).join("");
  const rel = related(s), nx = nextUp(s);
  pages["news/" + s.id + "/index.html"] = head({
    title: `${s.seo || s.title} | ${NAME}`, ogTitle: s.title, desc: s.dek, url: s.url, type: "article", image: s.art, ogImage: hasOg(s.id) ? "/assets/og/" + s.id + ".jpg" : null, preload: s.art,
    extraMeta: `<meta property="article:published_time" content="${iso(s.date)}">\n<meta property="article:modified_time" content="${iso(s.date)}">\n<meta property="article:section" content="${esc(sec.name)}">\n${tags.map(t => `<meta property="article:tag" content="${esc(t)}">`).join("\n")}\n`,
    ld: [crumbsLd(crumbs), { "@context": "https://schema.org", "@type": "NewsArticle", "@id": abs(s.url) + "#article", mainEntityOfPage: abs(s.url), headline: s.title.slice(0, 110), alternativeHeadline: s.dek, description: s.dek,
      image: s.art ? [abs(s.art)] : [SITE + "/assets/logo.webp"], datePublished: iso(s.date), dateModified: iso(s.date), articleSection: sec.name, keywords: tags.join(", "), wordCount: words, inLanguage: "en-US",
      contentLocation: s.city ? { "@type": "Place", name: s.city + ", Texas" } : undefined,
      author: authorOf(s) ? { "@type": "Person", name: authorOf(s).name, url: SITE + authorOf(s).url, description: authorOf(s).bio } : { "@type": "Organization", name: NAME + " Staff", url: SITE + "/about/" }, publisher: ORG, isAccessibleForFree: true,
      citation: (s.sources || []).map(x => ({ "@type": "CreativeWork", name: x[0], url: x[1] })) }]
  }) + header(s.cat) + `<main><article class="article">${crumbsHtml(crumbs.slice(0, 2))}
<h1>${esc(s.title)}</h1><p class="dek">${esc(s.dek)}</p>
<div class="art-meta">By ${authorOf(s) ? `<a href="${authorOf(s).url}">${esc(authorOf(s).name)}</a>` : NAME + " Staff"} · <time datetime="${iso(s.date)}">${fmt(s.date)}</time>${s.city ? " · " + esc(s.city) : ""}<span class="views" data-views hidden></span></div>
${s.art ? `<figure class="hero-fig">${art(s, "hero-img", true)}${figCap(s)}</figure>` : ""}
${basisHtml(s)}${isReport(s) ? rpNumbers(s) + `<section class="rp-sec rp-story">${rpHead("", "The Story")}` : ""}<div class="body">${s.body.map(p => /^<(ul|ol|table|h2|h3|figure|div|p |p>|blockquote|hr)/.test(p) ? p : "<p>" + p + "</p>").join("")}</div>${s.series === "ledger" ? LEDGER_FOOT(s) : ""}${isReport(s) ? "</section>" + rpLoc(s) + rpTimeline(s) + rpText("Why It Matters", s.why) + rpText("What\u2019s Next", s.next) : ""}
${ptStrip((s.people || []).map(id => PBY[id]), "People in This Story")}
${src ? `<aside class="sources${isReport(s) ? " rp-record" : ""}">${isReport(s) ? `<h2 class="rp-h">The Record</h2><p class="rp-note">Original documents and the reporting this story relies on.</p>` : s.series === "ledger" ? `<h2 class="lg-h">The Record</h2><p>These documents and reports are the research behind this edition of The 254 Ledger.</p>` : "<b>Sources</b>"}<ul>${src}</ul><small>Links marked Public record go to the original document. <a href="/standards/">How we report and correct</a>.</small></aside>` : ""}
${gpStory(s)}
<div class="share">Share: <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(abs(s.url))}" target="_blank" rel="noopener">Facebook</a> · <a href="https://twitter.com/intent/tweet?url=${encodeURIComponent(abs(s.url))}&text=${encodeURIComponent(s.title)}" target="_blank" rel="noopener">X</a> · <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(abs(s.url))}" target="_blank" rel="noopener">LinkedIn</a> · <a href="mailto:?subject=${encodeURIComponent(s.title)}&body=${encodeURIComponent(abs(s.url))}">Email</a> · <button type="button" class="share-copy" data-url="${abs(s.url)}" data-title="${esc(s.title)}">Copy link</button></div>
${nx ? `<a class="bld-promo next-up" href="${nx[0]}"><b>${nx[1]}</b><span>${nx[2]} →</span></a>` : ""}
<div class="module related"><h2>Keep reading</h2>${rel.pick.map(x => row(x, true, "side")).join("")}${rel.c ? `<a class="more" href="${rel.c.url}">More ${esc(rel.c.name)} news →</a>` : ""}</div>
</article>
${SIGNUP("h2")}</main>
` + footer();
});
// static pages
const simple = (file, url, title, desc, inner, noindex, active, ld) => pages[file] = head({ title, desc, url, noindex, ld }) + header(active || null) + "<main>" + inner + "</main>\n" + footer();
simple("about/index.html", "/about/", `About ${NAME} | Independent News for Central Texas`, `${NAME} is independent news for Central Texas: business, growth, real estate, government, schools, sports and community, from public records.`,
  `<div class="page-hero"><div class="wrap"><span class="kicker">About</span><h1>Independent news <span>for the 254</span></h1><p>${NAME} is independent news for Central Texas: business, growth, real estate, government, schools, sports and community across the 254. We build every story from public records.</p></div></div>
<section class="block"><div class="wrap prose">
<h2>What we cover</h2><ul><li><b>Economic development:</b> incentive deals, tax breaks, EDC land and job deals, and new industrial parks.</li><li><b>Industrial and major projects:</b> plants, data centers, warehouses, energy, hospitals and roads.</li><li><b>Business:</b> openings, closings, expansions, layoffs and the region's big employers.</li><li><b>Major money:</b> sales tax, budgets, bonds, tax rates, big contracts, land and commercial real estate.</li><li><b>Real estate:</b> home prices, mortgage rates and the housing market.</li><li><b>Government that moves money:</b> the council, county and EDC votes behind all of it.</li></ul>
<p>Our coverage area is Bell, McLennan, Coryell and Lampasas counties: Waco, Temple, Killeen, Belton, Harker Heights, Copperas Cove and the towns around them, treated as one regional economy.</p>
<h2>What we publish</h2><ul><li><b>Daily news</b> built on filings, agendas, court records and official releases.</li><li><a href="/coming-to-the-254/">Coming to the 254</a>: every opening and major project, with dollars, status and dates.</li><li><a href="/biggest-projects-2026/">Biggest Projects of 2026</a>: the region's largest projects, ranked by dollar value.</li><li><a href="/incentives/">254 Incentive Tracker</a>: every tax break and incentive deal we can document, with the jobs promised and the record behind it.</li><li><a href="/largest-employers/">Largest Employers</a>: who employs the 254, from official city reports.</li><li><a href="/aerospace/">Aerospace and Space in the 254</a>: SpaceX McGregor, L3Harris Waco and the aerospace makers around them.</li><li><a href="/real-estate/">254 Housing Dashboard</a>: daily mortgage rates and monthly local home prices.</li><li><b>Agenda Watch</b> every Monday: the week's votes that involve money or development.</li><li><b>Monthly reports</b> on sales tax, construction and jobs.</li><li><a href="/letters/">The 254 Ledger</a> every Thursday: founder Jake Ruse's letter on the Central Texas economy, the one place for his analysis and opinion.</li></ul>
<h2>How we report</h2><ul><li><b>Public records first.</b> Other outlets are tips; when one broke a story, we credit and link it.</li><li><b>Straight down the middle.</b> No political lean, no opinions in news stories, and every side's position stated fairly.</li><li><b>In our own words.</b> We don't copy other outlets' stories, and we don't quote people unless the quote comes from our own reporting.</li><li><b>Every story shows its work.</b> Sources are linked at the bottom, and public records are labeled.</li></ul>
<h2>Who it's for</h2><p>Business owners, developers, brokers, contractors, bankers, economic development and city leaders, and anyone in the 254 who wants to know what's being built and why.</p>
<h2>Our owner's business interests</h2><p>Founder Jake Ruse works in commercial HVAC and real estate in Central Texas, and 254 Build &amp; Facilities earns money by connecting commercial projects with local contractors. When a story involves a company, project or person Jake has a business relationship with, we say so in the story. Business interests and sponsors never change what we report or how.</p>
<h2>Corrections</h2><p>If we get something wrong, we fix it and note the change. Spot an error? <a href="/contact/">Tell us</a>. Our full standards: <a href="/standards/">Editorial standards</a>.</p>
<h2>Sponsors and advertising</h2><p>Sponsored listings are clearly marked "Sponsored." Sponsors don't influence our coverage or story selection, and a listing isn't an endorsement.</p>
<h2>Get in touch</h2><p>Confidential business tips: <a href="/tips/">send a tip</a>. Podcast guests and advertising: <a href="/contact/">contact us</a> or email <a href="mailto:jake.ruse@254txinsider.com">jake.ruse@254txinsider.com</a>.</p></div></section>`, false, null, [crumbsLd([["Home", "/"], ["About", "/about/"]]), { "@context": "https://schema.org", "@type": "AboutPage", url: SITE + "/about/", name: "About " + NAME, about: { "@id": SITE + "/#org" } }]);
simple("contact/index.html", "/contact/", `Contact & News Tips | ${NAME}`, `Send a news tip, pitch a podcast guest, or ask about advertising with ${NAME}.`,
  `<div class="page-hero"><div class="wrap"><span class="kicker">Contact</span><h1>Send Us a <span>Tip</span></h1><p>News tips, podcast guests, advertising: it all comes here.</p></div></div>
<section class="block"><div class="wrap" style="max-width:760px"><form class="form" name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/">
<input type="hidden" name="form-name" value="contact"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<label>Name <input name="name" required></label><label>Email <input type="email" name="email" required></label>
<label>Topic <select name="topic" id="topic"><option value="tip">News tip</option><option value="podcast">Podcast guest</option><option value="advertise">Advertising</option><option value="other">Something else</option></select></label>
<label>Message <textarea name="message" required></textarea></label><div><button class="btn" type="submit">Send</button></div></form></div></section>`);
// ---------- Business data products: Biggest Projects, Incentive Tracker, Largest Employers, Tips ----------
{ const load = f => { const sb = { window: {} }; try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/" + f), "utf8"), sb); } catch (e) { dataErr(f, e); } return sb.window; };
  const INC = load("incentives.js").INCENTIVES || { updated: "", items: [] }, EMP = load("employers.js").EMPLOYERS || { updated: "", areas: [] };
  const usd = v => v == null ? "" : v >= 1e9 ? "$" + (v / 1e9).toFixed(v % 1e9 ? 1 : 0) + " billion" : v >= 1e6 ? "$" + (v / 1e6).toFixed(v % 1e6 && v < 1e8 ? 1 : 0).replace(/\.0$/, "") + " million" : "$" + Math.round(v).toLocaleString("en-US");
  const num = v => v == null ? "" : Number(v).toLocaleString("en-US");
  const dval = x => x.val || Math.max(0, ...[...(x.d + " " + x.n).matchAll(/\$([\d.,]+)\s*(billion|million)?/gi)].map(m => parseFloat(m[1].replace(/,/g, "")) * (/billion/i.test(m[2] || "") ? 1e9 : /million/i.test(m[2] || "") ? 1e6 : 1)));
  const tbl = (head, rows) => `<div class="sc-wrap"><table class="sc-table"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
  const ext = (t, u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
  const hero = (k, h, p, crumbs) => `<div class="page-hero"><div class="wrap">${crumbsHtml(crumbs)}<span class="kicker">${k}</span><h1>${h}</h1><p>${p}</p></div></div>`;
  // Biggest projects of 2026 (ranked from the Coming to the 254 tracker)
  { const url = "/biggest-projects-2026/", crumbs = [["Home", "/"], ["Business", "/business/"], ["Biggest Projects of 2026", url]];
    const list = CM.items.map(x => [dval(x), x]).filter(a => a[0] >= 1e6 && !/Closed|Closing/.test(a[1].status)).sort((a, b) => b[0] - a[0]).slice(0, 25);
    const total = list.reduce((s, a) => s + a[0], 0);
    const faq = [["What is the biggest project in the 254 in 2026?", list.length ? `${esc(list[0][1].n)} in ${esc(list[0][1].city)}, at about ${usd(list[0][0])}, is the largest project on our tracker. Status: ${esc(list[0][1].status.toLowerCase())}.` : "Our tracker has no dollar figures yet."],
      ["How is this list ranked?", "By the dollar value stated in the project's public record or official announcement: state construction filings, city and county agendas, EDC releases and company announcements. Proposed projects are included and labeled. We don't estimate values."],
      ["What counts as the 254?", "Bell, McLennan, Coryell and Lampasas counties and nearby towns, including Temple, Killeen, Belton, Harker Heights, Copperas Cove, Waco and Lacy Lakeview."],
      ["Is a project missing?", `Send it to us with a link to the record on our <a href="/tips/">tip page</a>. We update the list as the tracker changes.`]];
    simple("biggest-projects-2026/index.html", url, `Biggest Projects in Central Texas in 2026 | ${NAME}`, `The 25 biggest development, industrial and construction projects in the 254 in 2026, ranked by dollar value from public records.`,
      hero("The 254 List", "Biggest Projects <span>of 2026</span>", `The largest projects in Central Texas this year, ranked by the dollar value in each project's public record. ${list.length} projects, about ${usd(total)} in all.`, crumbs) +
      `<section class="block"><div class="wrap">${tbl(["Rank", "Project", "City", "Value", "Status", "Source"], list.map(([v, x], i) => `<tr><td>${i + 1}</td><th scope="row"><a href="${x.url}">${esc(x.n)}</a><small>${esc(x.d)}</small></th><td>${esc(x.city)}</td><td>${usd(v)}</td><td><span class="cm-st ${CM_CLS[x.status] || ""}">${esc(x.status)}</span></td><td>${ext(x.src[0], x.src[1])}</td></tr>`))}
<p class="hs-note">Ranked by the value stated in each record. Proposed and permit-stage projects can change or be canceled. Updated ${esc(gDate(CM.updated))} from <a href="/coming-to-the-254/">Coming to the 254</a>.</p>${faqHtml("Common <span>questions</span>", faq)}</div></section>`, false, "business", [crumbsLd(crumbs), faqLd(faq), { "@context": "https://schema.org", "@type": "ItemList", name: "Biggest projects in Central Texas in 2026", itemListElement: list.map(([v, x], i) => ({ "@type": "ListItem", position: i + 1, name: x.n, url: abs(x.url) })) }]);
  }
  // 254 Incentive Tracker
  { const url = "/incentives/", crumbs = [["Home", "/"], ["Growth", "/growth/"], ["254 Incentive Tracker", url]], I = INC.items;
    const faq = [["What is a Chapter 380 or 381 agreement?", "A Texas law lets cities (Chapter 380) and counties (Chapter 381) give grants, loans or tax rebates to companies to promote economic development, usually tied to jobs and investment targets."],
      ["What is a Chapter 312 tax abatement?", "A city or county agrees to exempt part of the added value of a new project from property taxes for up to 10 years. The land must first be in a reinvestment zone, which is why zone designations show up on council agendas before abatements."],
      ["Where do these numbers come from?", "Council, commissioners court and EDC records, state award reports and official announcements, linked on every row. When only a news report of an official action is available, we say so."],
      ["Do companies have to deliver the jobs they promise?", "Most agreements require the company to meet investment and job targets, and many let the city or county reduce or claw back the incentive if it doesn't. The exact terms are in each agreement."]];
    simple("incentives/index.html", url, `254 Incentive Tracker: Tax Breaks and Deals | ${NAME}`, `Every economic development incentive we can document in Central Texas: tax abatements, 380 and 381 deals, EDC grants and state awards, with records.`,
      hero("The 254 List", "254 Incentive <span>Tracker</span>", `Tax abatements, Chapter 380 and 381 agreements, EDC grants and state awards for companies in Central Texas, with the jobs and investment promised and a link to the record. ${I.length} deals tracked.`, crumbs) +
      `<section class="block"><div class="wrap">${tbl(["Company and project", "City", "Incentive", "Value", "Jobs", "Investment", "Approved", "Record"], I.map(x => `<tr id="${esc(x.id)}"><th scope="row">${esc(x.company)}<small>${esc(x.project)}</small><small>${esc(x.terms)}${x.note ? " " + esc(x.note) : ""}</small></th><td>${esc(x.city)}</td><td>${esc(x.type)}<small>${esc(x.grantor)} · ${esc(x.status)}</small></td><td>${usd(x.value)}</td><td>${num(x.jobs)}</td><td>${usd(x.investment)}</td><td>${esc(x.approved || "Pending")}</td><td>${x.rec ? ext(x.rec[0], x.rec[1]) + ' <span class="src-tag">Public record</span>' : ""}${x.news ? (x.rec ? "<br>" : "") + ext(x.news[0], x.news[1]) : ""}</td></tr>`))}
<p class="hs-note">Updated ${esc(gDate(INC.updated))}. Values are as stated in the record; blank means the record doesn't state it. Know of a deal we're missing? <a href="/tips/">Send it to us</a>.</p>${faqHtml("Common <span>questions</span>", faq)}</div></section>`, false, "growth", [crumbsLd(crumbs), faqLd(faq)]);
  }
  // Largest employers
  { const url = "/largest-employers/", crumbs = [["Home", "/"], ["Business", "/business/"], ["Largest Employers in the 254", url]], A = EMP.areas;
    const faq = [["Who is the largest employer in Central Texas?", "Fort Hood. Killeen's FY2024 financial report lists III Corps and Fort Hood at 32,000 employees, plus thousands more in defense contractors and the civilian personnel office."],
      ["What is the largest private employer in Temple?", "Baylor Scott & White Health, with 8,015 employees in Temple's FY2023 financial report."],
      ["What is the largest employer in Waco?", "Baylor University, with 4,034 employees in Waco's FY2024 financial report, followed by Baylor Scott & White Health."],
      ["Where do these numbers come from?", "Each city's annual comprehensive financial report, which lists its principal employers, or the city's economic development office. We copy the published counts and link each source."]];
    simple("largest-employers/index.html", url, `Largest Employers in Central Texas (254) | ${NAME}`, `The biggest employers in Killeen, Temple, Waco, Belton, Harker Heights, Stephenville and Lampasas, with employee counts from official city reports.`,
      hero("The 254 List", "Largest Employers <span>in the 254</span>", "The top employers in each Central Texas city, with the employee counts each city publishes in its official financial report.", crumbs) +
      `<section class="block"><div class="wrap"><div class="city-nav">${A.map(a => `<a href="#${a.id}">${esc(a.area)}</a>`).join("")}</div>${A.map(a => `<h2 class="list-head" id="${a.id}">${esc(a.area)} <span>(${esc(a.county)} County)</span></h2>${tbl(["Rank", "Employer", "Employees", "Industry"], a.rows.map((r, i) => `<tr><td>${i + 1}</td><th scope="row">${esc(r[0])}</th><td>${num(r[1])}</td><td>${esc(r[2])}</td></tr>`))}<p class="hs-note">Source: ${ext(a.src[0], a.src[1])} (${esc(a.asOf)}).${a.note ? " " + esc(a.note) : ""}</p>`).join("")}
<p class="hs-note">Copperas Cove and Coryell County don't publish a principal employers list we could find. Updated ${esc(gDate(EMP.updated))}. See also <a href="/top-companies/">Top 254 Companies</a> and <a href="/jobs/">Jobs &amp; Who's Hiring</a>.</p>${faqHtml("Common <span>questions</span>", faq)}</div></section>`, false, "business", [crumbsLd(crumbs), faqLd(faq)]);
  }
  // Aerospace and Space in the 254
  { const AE = load("aerospace.js").AEROSPACE || { updated: "", items: [] }, IT = AE.items, url = "/aerospace/", crumbs = [["Home", "/"], ["Business", "/business/"], ["Aerospace and Space in the 254", url]];
    const rx = x => new RegExp(x.kw, "i");
    const link = (t, u) => /^\//.test(u) ? `<a href="${esc(u)}">${esc(t)}</a>` : ext(t, u);
    const news = x => ALL.filter(s => rx(x).test(s.title + " " + s.dek)).slice(0, 4);
    const trk = x => CM.items.filter(c => rx(x).test(c.n + " " + c.d));
    const inc = x => INC.items.filter(i => rx(x).test(i.company + " " + i.project));
    const allNews = ALL.filter(s => IT.some(x => rx(x).test(s.title + " " + s.dek))).slice(0, 8);
    const kinds = ["Space", "Aircraft", "Parts & materials"].filter(k => IT.some(x => x.kind === k));
    const card = x => { const co = x.co && CO.items.find(c => c.id === x.co), n = news(x), t = trk(x), i = inc(x);
      return `<article class="cm-card" id="${esc(x.id)}"><h3>${esc(x.n)}</h3><p class="hs-note">${esc(x.city)}, ${esc(x.county)} County · ${esc(x.where)}</p><p>${esc(x.what)}</p>` +
        (x.facts.length ? `<ul>${x.facts.map(f => `<li><b>${esc(f[0])}:</b> ${esc(f[1])} <small>(${link(f[2], f[3])})</small></li>`).join("")}</ul>` : "") +
        (i.length ? `<p><b>Incentives:</b> ${i.map(r => `<a href="/incentives/#${esc(r.id)}">${esc(r.type)}${r.value ? ", " + usd(r.value) : ""} (${esc(r.status.toLowerCase())})</a>`).join("; ")}</p>` : "") +
        (t.length ? `<p><b>On our tracker:</b> ${t.map(c => `<a href="${c.url}">${esc(c.n)}</a> (${esc(c.status)})`).join("; ")}</p>` : "") +
        `<p><b>Latest news:</b> ${n.length ? n.map(s => `<a href="${s.url}">${esc(s.title)}</a> <small>(${esc(gDate(s.date))})</small>`).join("<br>") : "No stories yet. We watch county, city and state records for this site."}</p>` +
        (co ? `<p><a href="${co.url}">Company profile</a></p>` : "") + `</article>`; };
    const sx = IT.find(x => x.kind === "Space"), big = IT.find(x => x.id === "l3harris-waco");
    const faq = [["Does SpaceX have a site in Central Texas?", sx ? `Yes. ${esc(sx.n)} in ${esc(sx.city)}, in ${esc(sx.county)} County, is SpaceX's rocket engine test site. Every Merlin and Raptor engine is test-fired there before flight.` : "Not on our list yet."],
      ["What aerospace companies are in the 254?", `${IT.length} on our list: ${IT.map(x => esc(x.n) + " (" + esc(x.city) + ")").join(", ")}.`],
      ["What is the largest aerospace employer in the 254?", big ? `${esc(big.n)} in ${esc(big.city)}, with ${esc(big.facts[0][1])}.` : "Employer counts are on our Largest Employers page."],
      ["Where do these facts come from?", "City financial reports, state construction filings, state incentive awards and the companies' own published fact sheets and location pages, linked beside each number. We don't estimate jobs or dollars."],
      ["How do I tell you about an aerospace project?", `Send it with a link to the record on our <a href="/tips/">tip page</a>.`]];
    simple("aerospace/index.html", url, `Aerospace and Space in Central Texas | ${NAME}`, `SpaceX McGregor, L3Harris Waco, SeAH Superalloy and the other aerospace and space companies in the 254, with jobs, investment and the latest news.`,
      hero("The 254 List", "Aerospace and Space <span>in the 254</span>", `Rocket engines in McGregor, military aircraft in Waco, and the metals and parts that go into them. ${IT.length} companies, with the numbers from their records and every story we've written about them.`, crumbs) +
      `<section class="block"><div class="wrap"><div class="city-nav">${IT.map(x => `<a href="#${esc(x.id)}">${esc(x.n)}</a>`).join("")}</div>` +
      kinds.map(k => `<h2 class="list-head">${esc(k)}</h2>` + `<div class="cm-grid">${IT.filter(x => x.kind === k).map(card).join("")}</div>`).join("") +
      (allNews.length ? `<h2 class="list-head">Latest <span>aerospace news</span></h2><ul>${allNews.map(s => `<li><a href="${s.url}">${esc(s.title)}</a> <small>(${esc(gDate(s.date))})</small></li>`).join("")}</ul>` : "") +
      `<p class="hs-note">Updated ${esc(gDate(AE.updated))}. See also <a href="/coming-to-the-254/">Coming to the 254</a>, the <a href="/incentives/">254 Incentive Tracker</a> and <a href="/largest-employers/">Largest Employers</a>. Know about an aerospace or space project? <a href="/tips/">Send a confidential tip</a>.</p>${faqHtml("Common <span>questions</span>", faq)}</div></section>`, false, "business",
      [crumbsLd(crumbs), faqLd(faq), { "@context": "https://schema.org", "@type": "ItemList", name: "Aerospace and space companies in Central Texas", itemListElement: IT.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.n, url: abs(url + "#" + x.id) })) }]);
  }
  // Confidential tips
  simple("tips/index.html", "/tips/", `Send a Confidential Business Tip | ${NAME}`, `Know about a deal, a new business, a closing or a project before it's public? Send 254 Texas Insider a confidential tip. We protect our sources.`,
    hero("Tips", "Send a <span>confidential tip</span>", "Hear about a deal, a plant, a land sale, an opening or a closing before it's public? Tell us. We protect our sources.", [["Home", "/"], ["Tips", "/tips/"]]) +
    `<section class="block"><div class="wrap" style="max-width:760px"><div class="prose"><ul><li><b>We keep your name private.</b> We never publish who sent a tip without your permission.</li><li><b>We check everything.</b> A tip starts our reporting. We publish only what we can confirm in public records or with on-the-record sources.</li><li><b>Leave your name off if you want.</b> Name and contact fields are optional, but a way to reach you helps us confirm details.</li><li><b>Records help.</b> An agenda item, filing number, address or company name gets us there fastest.</li></ul></div>
<form class="form" name="tip" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thanks/"><input type="hidden" name="form-name" value="tip"><p class="hidden"><label>Don't fill this out: <input name="bot-field"></label></p>
<label>What do you know? <textarea name="tip" rows="6" required placeholder="Company, project, address, city, timing, and where we can confirm it"></textarea></label>
<label>City <input name="city" placeholder="Temple, Killeen, Waco..."></label>
<label>Your name (optional) <input name="name"></label><label>Email or phone (optional) <input name="contact"></label>
<label><input type="checkbox" name="ok_to_contact" value="yes"> You can contact me to follow up</label>
<div><button class="btn" type="submit">Send tip</button></div></form>
<p class="hs-note">For something extra sensitive, email <a href="mailto:jake.ruse@254txinsider.com">jake.ruse@254txinsider.com</a> from a personal address.</p></div></section>`, false, null, [crumbsLd([["Home", "/"], ["Tips", "/tips/"]])]);
}
// ---------- Link in bio (/links/): the page Instagram's profile link opens. Tap a picture, land on the story. ----------
{ const UTM = "?utm_source=instagram&utm_medium=social&utm_campaign=link_in_bio";
  const GUIDES = [["Coming to the 254", "/coming-to-the-254/"], ["The 254 Ledger", "/letters/"], ["Top 254 Companies", "/top-companies/"], ["Housing Dashboard", "/real-estate/"], ["Business", "/business/"], ["Latest News", "/latest/"]];
  const tiles = ALL.slice(0, 36).map(s => `<a class="lb-tile" href="${s.url}${UTM}">${s.art ? `<img src="${s.art}" alt="${esc(s.title)}" width="1200" height="675" loading="lazy">` : `<span class="lb-noart">${esc(catLabel(s.cat))}</span>`}<span class="lb-t">${esc(s.title)}</span></a>`).join("");
  simple("links/index.html", "/links/", `Today's Stories | ${NAME}`, `Tap any picture to read the story from the 254 Texas Insider Instagram. The newest Central Texas stories, guides and scores.`,
  `<style>.lb{max-width:760px;margin:0 auto;padding:18px 16px 40px}.lb h1{font-size:1.5rem;margin:0 0 4px}.lb p.lb-sub{margin:0 0 14px;color:#555}.lb-guides{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:18px}.lb-guides a{display:block;text-align:center;padding:12px 8px;border-radius:10px;background:#13233f;color:#fff;font-weight:700;text-decoration:none}.lb-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}@media(min-width:600px){.lb-grid{grid-template-columns:repeat(3,1fr)}.lb-guides{grid-template-columns:repeat(4,1fr)}}.lb-tile{display:block;text-decoration:none;color:inherit}.lb-tile img,.lb-noart{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;background:#13233f}.lb-noart{display:flex;align-items:center;justify-content:center;color:#f28c28;font-weight:700}.lb-t{display:block;font-size:.85rem;line-height:1.25;margin-top:5px;font-weight:600}</style>
<div class="lb"><h1>Tap a picture to read the story</h1><p class="lb-sub">The newest Central Texas stories from 254 Texas Insider, newest first.</p><div class="lb-guides">${GUIDES.map(g => `<a href="${g[1]}${UTM}">${g[0]}</a>`).join("")}</div><div class="lb-grid">${tiles}</div></div>`, true);
}
simple("privacy/index.html", "/privacy/", `Privacy Policy | ${NAME}`, `How ${NAME} handles visitor data, newsletter signups and analytics.`,
  `<div class="page-hero"><div class="wrap"><span class="kicker">Legal</span><h1>Privacy <span>Policy</span></h1><p>Last updated November 24, 2026.</p></div></div>
<section class="block"><div class="wrap prose"><h2>What we collect</h2><p>When you sign up for our newsletter or send us a message, we collect what you enter, such as your name and email address. We use it only to send you ${NAME} updates or to reply to you. We do not sell your information.</p>
<h2>Analytics</h2><p>We use Google Analytics to understand how many people visit the site and which stories they read. Google Analytics uses cookies and collects information such as pages viewed, approximate location and device type. You can learn more at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">Google's partner sites policy</a> or opt out with the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google Analytics opt-out add-on</a>.</p>
<p>We also use Cloudflare Web Analytics to count visits and page views. It does not use cookies and does not track individual visitors. Learn more in <a href="https://www.cloudflare.com/web-analytics/" target="_blank" rel="noopener">Cloudflare's Web Analytics overview</a>.</p>
<h2>View counts</h2><p>We keep simple, anonymous counts of how many times each page is viewed. These counts do not identify you.</p>
<h2>Advertising</h2><p>We may show ads from local sponsors. If we add third-party ad networks in the future, we will update this page.</p>
<h2>Unsubscribing</h2><p>You can unsubscribe from our emails at any time by replying to any email or <a href="/contact/">contacting us</a>.</p>
<h2>Contact</h2><p>Questions about privacy? Email <a href="mailto:jake.ruse@254txinsider.com">jake.ruse@254txinsider.com</a>.</p></div></section>`);
simple("scoreboard/index.html", "/scoreboard/", `254 Scoreboard: Central Texas High School and College Scores and Playoff Tracker | ${NAME}`, "Scores, schedules and playoff tracker for Temple, Belton, Killeen, Waco and Central Texas high school and college sports: football, basketball, volleyball, soccer, baseball, softball, track, cross country and UIL band.", `<div class="page-hero"><div class="wrap"><span class="kicker">Sports</span><h1>254 <span>Scoreboard</span></h1><p>Boys and girls, high school and college. Scores, schedules and the playoff tracker for every season in Central Texas.</p></div></div><section class="block"><div class="wrap">${scoreboard(false)}</div></section>`, false, "sports", [crumbsLd([["Home", "/"], ["Sports", "/sports/"], ["254 Scoreboard", "/scoreboard/"]])]);
for (const sc of SCHOOLS) { const pg = schoolPage(sc); simple("scoreboard/" + sc.slug + "/index.html", sc.url, `${sc.name} Sports: Scores, Schedule and Playoffs | ${NAME}`, `${sc.name} (${sc.city}, Texas) sports scores, schedules and playoff status for boys and girls teams, updated daily by ${NAME}.`, pg.html, pg.noindex, "sports", [crumbsLd(pg.crumbs)]); }
{ const cp = comingPage(); simple("coming-to-the-254/index.html", "/coming-to-the-254/", `Coming to the 254: New Restaurants, Stores and Projects in Temple, Killeen, Waco and Belton | ${NAME}`, "What's coming to Central Texas: new restaurants, stores, gyms and big projects in Temple, Belton, Killeen, Harker Heights, Copperas Cove and Waco, with status and expected opening dates. Updated daily.", cp.html, false, "business", [crumbsLd([["Home", "/"], ["Business", "/business/"], ["Coming to the 254", "/coming-to-the-254/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Coming to the 254", itemListElement: CM.items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.n + " (" + x.city + ")" })) }].concat(cp.faq.length ? [faqLd(cp.faq)] : [])); }
simple("home-pros/index.html", "/home-pros/", `254 Home Pros: Trusted Local AC, Plumbing, Roofing and Foundation Pros | ${NAME}`, "Find a trusted local pro in Temple, Belton, Killeen, Waco and across Central Texas for AC, plumbing, roofing, foundation repair and more. One pro per trade, no bidding war.", homeHub(), false, "home-pros", [crumbsLd([["Home", "/"], ["254 Home Pros", "/home-pros/"]]), faqLd(HOME_FAQ), serviceLd("254 Home Pros", "Free homeowner requests matched to one local pro per trade: AC and heating, plumbing, electrical, roofing, foundation repair and more.", "/home-pros/", HOME_TRADES.map(t => t[0]))]);
simple("build/index.html", "/build/", `254 Build & Facilities: Commercial Contractors, Bids and Projects in Central Texas | ${NAME}`, "Find commercial HVAC, plumbing, electrical, roofing and construction pros in Temple, Killeen, Waco and Belton, plus open public bids and new projects in the 254.", buildHub(), false, "build", [crumbsLd([["Home", "/"], ["254 Build & Facilities", "/build/"]]), faqLd(BUILD_FAQ), serviceLd("254 Build & Facilities", "Commercial project requests matched to vetted local contractors and suppliers, plus a public bid board for Central Texas.", "/build/", TRADES.map(t => t[0]))]);
simple("thanks/index.html", "/thanks/", `Thanks! | ${NAME}`, `Thanks for reaching out to ${NAME}.`,
  `<div class="page-hero"><div class="wrap"><h1>Thank <span>You</span></h1><p>Got it. We'll be in touch. In the meantime, catch the latest on the homepage.</p><div class="btn-row"><a class="btn" href="/">Back to home</a></div></div></div>`, true);
simple("404.html", "/404.html", `Page not found | ${NAME}`, "Page not found.",
  `<div class="page-hero"><div class="wrap"><h1>Page Not <span>Found</span></h1><p>That page took a wrong exit off I-35.</p><div class="btn-row"><a class="btn" href="/">Back to home</a></div></div></div>`, true);

// ---------- feeds, sitemaps, robots, redirects ----------
// ---------- Development tracker partner page ----------
const DT_FAQ = [
  ["What is Central Texas Growth Watch?", "A $9.99-a-month service for residents that maps every plat, rezoning and subdivision on city and Bell County agendas in plain English, with links to the official agendas, minutes and meeting video. It starts with a 7-day free trial."],
  ["What does Growth Report Pro add?", "Unit and square-foot counts, applicants, engineers and owners, case numbers and exact agenda packet pages, pipeline totals, land sales, address reports, alerts on your areas and the Tuesday report email. Plans start at $99 a month for founding members, with a 24-hour free trial and no card needed."],
  ["What areas does it cover in the 254?", "Bell County (Commissioners Court and unincorporated areas), Temple, Belton, Killeen, Harker Heights, Nolanville, Salado and the small towns of Bell County. It also covers Williamson and Bastrop counties. Waco and McLennan County are not covered yet."],
  ["Where does the information come from?", "Public records: city council, planning and zoning, economic development and Commissioners Court agendas and minutes, recorded plats and state permits, each linked to the original document."],
  ["Is 254 Texas Insider paid for this?", "Yes. Central Texas Growth Watch and Growth Report are affiliate partners and we may earn a commission when you sign up. That never affects what we report."]
];
function devTracker() {
  return `<div class="page-hero gp-hero"><div class="wrap">${crumbsHtml([["Home", "/"], ["Bell County Development Tracker", "/development-tracker/"]])}<span class="kicker">Partner</span><h1>Bell County <span>Development Tracker</span></h1><p>Every subdivision, rezoning, annexation and incentive deal in Temple, Belton, Killeen, Harker Heights, Nolanville, Salado and Bell County, pulled from public records, mapped and linked to the agenda and minutes.</p></div></div>
<section class="block"><div class="wrap">
<p class="short-ans"><b>Short answer:</b> Residents use Central Texas Growth Watch ($9.99 a month after a 7-day free trial) to see what's being built near home. Developers, agents, lenders, engineers and builders use Growth Report Pro (from $99 a month, 24-hour free trial, no card) for pipeline totals, owners, alerts and the Tuesday report.</p>
${GROWTH_PARTNER("Bell County", false)}
<div class="gp-plans">
<div class="gp-plan"><span class="gp-who">For residents</span><h2>Growth Watch</h2><p class="gp-price">$9.99<small>/month after a 7-day free trial</small></p><ul><li>Map of every project near you</li><li>Plain-English summaries and status: filed, recommended, approved, denied or tabled</li><li>Links to each meeting's agenda, minutes and video</li><li>Temple, Belton, Killeen, Harker Heights, Nolanville, Salado and Bell County</li><li>Card required to start the free trial</li></ul><a class="btn gp-go" href="${GW_URL}" target="_blank" rel="sponsored noopener">Start your free trial<small>7 days, then $9.99 a month</small></a></div>
<div class="gp-plan gp-plan-pro"><span class="gp-who">For developers, brokers, lenders, engineers and builders</span><h2>Growth Report Pro</h2><p class="gp-price">From $99<small>/month for founding members</small></p><ul><li>Pipeline totals: approved homes, apartments, lots and square feet</li><li>Applicant, engineer, owner, case numbers and exact packet pages</li><li>Land that changed hands, address reports and CSV export</li><li>Alerts on your areas and the Tuesday report email</li></ul><a class="btn gp-go" href="${GR_URL}" target="_blank" rel="sponsored noopener">Try Pro free for 24 hours<small>No card needed</small></a></div>
</div>
<h2 class="list-head">Why it <span>matters</span></h2>
<p>Most people find out about a new subdivision, RV park or data center when the sign goes up. By then the vote is over. The tracker reads every agenda as it posts, so you see it at the filing stage, when public comment still counts. Recent examples from Bell County: two backup-generator air permits filed for data center projects in Temple, a 595-acre tax abatement zone at Synergy Industrial Park and Killeen's 97-acre Heroes Legacy Subdivision.</p>
${faqHtml("Common <span>questions</span>", DT_FAQ)}
<p class="gp-note">Central Texas Growth Watch and Growth Report are independent affiliate partners of ${NAME} and are not affiliated with any city or county. We may earn a commission; partners never affect our coverage. For our own reporting on what's coming, see <a href="/coming-to-the-254/">Coming to the 254</a>.</p>
</div></section>`;
}
simple("development-tracker/index.html", "/development-tracker/", `Bell County Development Tracker: Plats, Rezonings, Projects | ${NAME}`, "See every plat, rezoning and development project in Temple, Belton, Killeen, Harker Heights, Nolanville, Salado and Bell County, linked to public records.", devTracker(), false, "growth", [crumbsLd([["Home", "/"], ["Bell County Development Tracker", "/development-tracker/"]]), faqLd(DT_FAQ)]);

simple("advertise/index.html", "/advertise/", `Advertise With Us: Sponsorships in Temple, Killeen, Waco and Belton | ${NAME}`, `Sponsor Central Texas news, the Coming to the 254 tracker, the 254 Scoreboard, school and city pages, weather and traffic. One sponsor per spot, always labeled.`, advertisePage(), false, null, [crumbsLd([["Home", "/"], ["Advertise", "/advertise/"]])]);
simple("sip-the-254/index.html", "/sip-the-254/", `Sip the 254: Wineries, Tasting Rooms and Wine Bars in Salado, Temple, Waco and Lampasas | ${NAME}`, "Jake Ruse's guide to Central Texas wine: wineries, tasting rooms, mead and wine bars in Salado, Temple, Waco, Lampasas and Killeen, plus the fine-wine investment market and Texas wine by the numbers.", winePage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Things to Do", "/things-to-do/"], ["Sip the 254", "/sip-the-254/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Sip the 254: Central Texas wineries and wine bars", author: { "@type": "Person", name: "Jake Ruse", url: SITE + "/authors/jake-ruse/" }, itemListElement: WN.places.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": x.type === "Wine bar" ? "BarOrPub" : x.type === "Restaurant" ? "Restaurant" : "Winery", name: x.n, address: { "@type": "PostalAddress", streetAddress: x.where, addressLocality: x.city, addressRegion: "TX" } } })) }, ...guideLd("sip-the-254")]);
simple("golf/index.html", "/golf/", `Golf in the 254: Courses, Tee Times and Tournaments in Temple, Killeen, Salado and Waco | ${NAME}`, "Every golf course in Central Texas, from Sammons and Mill Creek to Stonetree, Cottonwood Creek and Hancock Park, with a golf-weather check, tournament calendar, and tips for beginners and better players.", golfPage(), false, "sports", [crumbsLd([["Home", "/"], ["Sports", "/sports/"], ["Golf in the 254", "/golf/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Golf courses in Central Texas", itemListElement: GF.places.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": x.type === "Indoor golf" ? "SportsActivityLocation" : "GolfCourse", name: x.n, address: { "@type": "PostalAddress", streetAddress: x.where, addressLocality: x.city, addressRegion: "TX" } } })) }, ...guideLd("golf")]);
simple("trails/index.html", "/trails/", `Best Hiking Trails in the 254: Temple, Belton, Waco, Killeen and Harker Heights | ${NAME}`, "The best hiking trails in Central Texas, from Cameron Park and Chalk Ridge Falls to Miller Springs, Dana Peak and Mother Neff State Park, with difficulty, shade, water and dog-friendly scorecards, closures and a heat check.", trailsPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Things to Do", "/things-to-do/"], ["Trails & Hiking", "/trails/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Hiking trails in Central Texas", itemListElement: TR.trails.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Place", name: x.n, url: SITE + "/trails/#" + x.id, address: { "@type": "PostalAddress", addressLocality: x.city, addressRegion: "TX" } } })) }, ...guideLd("trails")]);
simple("youth-sports/index.html", "/youth-sports/", `Youth Sports Complexes in the 254: Softball, Baseball, Soccer Fields and Leagues in Temple, Waco, Killeen | ${NAME}`, "Where to play youth sports in Central Texas: Parsons Sports Ranch, Crossroads Park, Riverbend Ballpark and more, with league sign-ups, admission rules and a weekend game-day forecast.", youthSportsPage(), false, "sports", [crumbsLd([["Home", "/"], ["Sports", "/sports/"], ["Youth Sports", "/youth-sports/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Youth sports complexes in Central Texas", itemListElement: YS.places.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "SportsActivityLocation", name: x.n, url: SITE + "/youth-sports/#" + x.id, address: { "@type": "PostalAddress", streetAddress: x.where.split(",")[0], addressLocality: x.city, addressRegion: "TX" } } })) }, ...guideLd("youth-sports")]);
simple("parks/index.html", "/parks/", `Splash Pads and Playgrounds in the 254: Temple, Belton, Killeen, Waco Parks for Kids | ${NAME}`, "Free splash pads and the best kids' playgrounds in Central Texas, with splash pad seasons and hours, covered and toddler-area details, accessible playgrounds and pavilion rentals.", parksPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Things to Do", "/things-to-do/"], ["Parks & Splash Pads", "/parks/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Splash pads and playgrounds in Central Texas", itemListElement: PK.parks.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Park", name: x.n, url: SITE + "/parks/#" + x.id, address: { "@type": "PostalAddress", streetAddress: x.where.split(",")[0], addressLocality: x.city, addressRegion: "TX" } } })) }, ...guideLd("parks")]);
simple("holiday-hours/index.html", "/holiday-hours/", `Holiday Hours in the 254: ${HP.holiday.name} Trash Pickup, Closures and Store Hours | ${NAME}`, `${HP.holiday.name} 2026 trash pickup changes, city closures, post office, bank and store hours for Temple, Killeen, Belton, Harker Heights and Waco.`, holidayHoursPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Holiday Hours", "/holiday-hours/"]]), ...guideLd("holiday-hours")]);
simple("city-services/index.html", "/city-services/", `City Services in the 254: Police and Fire Non-Emergency, Water and Trash | ${NAME}`, "Police, fire and animal control non-emergency numbers, water, trash, power outages and car registration for Temple, Killeen, Belton and Waco.", cityServicesPage(), false, null, [crumbsLd([["Home", "/"], ["City Services", "/city-services/"]]), ...guideLd("city-services")]);
simple("food-help/index.html", "/food-help/", `Free Meals and Food Pantries in Temple, Killeen, Belton and Waco | ${NAME}`, "Free Thanksgiving and holiday meals, hot meals and food pantries in Temple, Belton, Killeen, Copperas Cove and Waco, with hours and ID rules.", foodHelpPage(), false, null, [crumbsLd([["Home", "/"], ["Free Meals & Food Help", "/food-help/"]]), ...guideLd("food-help")]);
simple("arts/index.html", "/arts/", `Theater and Live Music in the 254: Plays, Concerts and Shows in Temple, Killeen, Belton and Waco | ${NAME}`, "Where to see plays, concerts and live music in Temple, Belton, Killeen, Salado and Waco: theaters, the symphony, music venues and free concerts.", artsPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Things to Do", "/things-to-do/"], ["Theater & Live Music", "/arts/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Theaters and live music venues in Central Texas", itemListElement: AR.places.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": x.kind === "Classes" ? "EducationalOrganization" : x.kind === "Free Concert Series" ? "EventSeries" : "PerformingArtsTheater", name: x.n, url: SITE + "/arts/#" + x.id, sameAs: x.url, ...(x.where ? { address: { "@type": "PostalAddress", streetAddress: x.where, addressLocality: x.city, addressRegion: "TX", addressCountry: "US" } } : {}) } })) }, ...guideLd("arts")]);
simple("stay/index.html", "/stay/", `Where to Stay in the 254: Hotels in Waco, Temple, Killeen and Salado, Upscale to Budget | ${NAME}`, "Hotels and inns in Central Texas from boutique and upscale to mid-range and budget-friendly, including Hotel 1928, Hotel Herringbone and the Stagecoach Inn, with direct booking links.", stayPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Things to Do", "/things-to-do/"], ["Where to Stay", "/stay/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Hotels in Central Texas", itemListElement: LD.hotels.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Hotel", name: x.n, url: SITE + "/stay/#" + x.id, address: { "@type": "PostalAddress", addressLocality: x.city, addressRegion: "TX" } } })) }, ...guideLd("stay")]);
simple("local-government/index.html", "/local-government/", `Who Runs the 254: Mayors, City Councils and County Judges in Temple, Killeen, Waco | ${NAME}`, "Mayors, city councils, county judges and commissioners for Temple, Killeen, Waco, Belton, Harker Heights, Copperas Cove and Bell, McLennan, Coryell and Lampasas counties, with meeting times and how to speak.", govPage(), false, "government", [crumbsLd([["Home", "/"], ["Government", "/government/"], ["Who Runs the 254", "/local-government/"]]), ...guideLd("local-government")]);
simple("child-care/index.html", "/child-care/", `Child Care and Daycare in the 254: Licensed Centers in Temple, Belton, Killeen, Waco | ${NAME}`, "Every state-licensed child care center in Temple, Belton, Killeen, Harker Heights, Copperas Cove and Waco, with hours, ages, directions and state inspection records, plus child care scholarships, free pre-K and Fort Hood options.", daycarePage(), false, "education", [crumbsLd([["Home", "/"], ["Education", "/education/"], ["Child Care", "/child-care/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Licensed child care centers in Central Texas", numberOfItems: DC.centers.length, itemListElement: DC.centers.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "ChildCare", name: x.n, url: SITE + "/child-care/#" + x.id, sameAs: "https://childcare.hhs.texas.gov/Public/OperationDetails?operationId=" + x.op, ...(x.phone ? { telephone: x.phone } : {}), address: { "@type": "PostalAddress", streetAddress: x.addr, addressLocality: x.city, addressRegion: "TX", postalCode: x.zip, addressCountry: "US" }, ...(x.ll ? { geo: { "@type": "GeoCoordinates", latitude: x.ll[0], longitude: x.ll[1] } } : {}) } })) }, ...guideLd("child-care")]);
simple("christmas-lights/index.html", "/christmas-lights/", `Christmas Lights and Holiday Events in Temple, Belton, Killeen, Waco 2026 | ${NAME}`, "Where to see Christmas lights in the 254 in 2026: drive-thru light displays, lights tours, Christmas parades, tree lightings, Santa and holiday markets in Temple, Belton, Killeen, Salado and Waco.", holidayPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Things to Do", "/things-to-do/"], ["Christmas Lights", "/christmas-lights/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Christmas lights and holiday events in Central Texas", itemListElement: HL.displays.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "TouristAttraction", name: x.n, url: SITE + "/christmas-lights/#" + x.id, description: x.d, address: { "@type": "PostalAddress", streetAddress: x.where, addressLocality: x.city, addressRegion: "TX" } } })) }, ...guideLd("christmas-lights")]);
simple("visit-waco/index.html", "/visit-waco/", `Things to Do in Waco, TX: Silos, Mammoth, Dr Pepper Museum Guide | ${NAME}`, "Things to do in Waco, Texas: Magnolia Market at the Silos, Waco Mammoth National Monument, the Dr Pepper Museum, Cameron Park Zoo and more, with hours, prices, free things to do and itineraries.", visitWacoPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Things to Do", "/things-to-do/"], ["Visit Waco", "/visit-waco/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Things to do in Waco, Texas", itemListElement: VW.places.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "TouristAttraction", name: x.n, url: SITE + "/visit-waco/#" + x.id, address: { "@type": "PostalAddress", streetAddress: x.where, addressLocality: "Waco", addressRegion: "TX" } } })) }, ...guideLd("visit-waco")]);
simple("moving-to-fort-hood/index.html", "/moving-to-fort-hood/", `Moving to Fort Hood (Fort Cavazos): Newcomer Guide to Killeen | ${NAME}`, "Moving to Fort Hood, formerly Fort Cavazos: visitor passes, on- and off-post housing, Killeen ISD schools, child care, registering your car in Texas and settling in around Killeen.", fortHoodPage(), false, "real-estate", [crumbsLd([["Home", "/"], ["Real Estate", "/real-estate/"], ["Moving to Fort Hood", "/moving-to-fort-hood/"]]), ...guideLd("moving-to-fort-hood")]);
simple("right-now/index.html", "/right-now/", `Right Now in the 254: Weather Alerts, School Closings, Burn Bans | ${NAME}`, "Live weather alerts plus school closings, burn bans, lake levels, power outages and road conditions for Temple, Belton, Killeen, Harker Heights, Copperas Cove and Waco.", rightNowPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Right Now", "/right-now/"]]), ...guideLd("right-now")]);
simple("moving-to-fort-hood/checklist/index.html", "/moving-to-fort-hood/checklist/", `Your Fort Hood Newcomer Checklist | ${NAME}`, "Thanks for subscribing to 254 Texas Insider. Download your free Fort Hood newcomer checklist PDF.", `<div class="page-hero fh-hero"><div class="wrap"><span class="kicker">Thanks for subscribing</span><h1>Your Fort Hood <span>Checklist</span></h1><p>You're on the list for The Pulse of the 254, our free weekly newsletter. Your checklist is ready.</p></div></div><section class="block"><div class="wrap narrow"><p class="gf-act"><a class="btn" href="/downloads/fort-hood-newcomer-checklist.pdf" download>Download the checklist (PDF) ↓</a></p><p>Print it, check things off, and keep the official links handy. Welcome to the 254.</p><p class="hs-note">Next: <a href="/moving-to-fort-hood/">Moving to Fort Hood guide</a> · <a href="/child-care/">Child care</a> · <a href="/school-calendars/">School calendars</a> · <a href="/right-now/">Right Now in the 254</a></p></div></section>`, true, "real-estate");
simple("dog-parks/index.html", "/dog-parks/", `Dog Parks in Killeen, Temple, Harker Heights and Copperas Cove | ${NAME}`, "Off-leash dog parks in the 254: Killeen, Harker Heights, Temple, Copperas Cove and Nolanville, with hours, small-dog areas, rules and directions from each city.", dogParksPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Things to Do", "/things-to-do/"], ["Dog Parks", "/dog-parks/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Dog parks in Central Texas", itemListElement: LC.dogparks.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Park", name: x.n, url: SITE + "/dog-parks/#" + x.id, address: { "@type": "PostalAddress", streetAddress: x.where, addressLocality: x.city, addressRegion: "TX" } } })) }, ...guideLd("dog-parks")]);
simple("swimming/index.html", "/swimming/", `Pools and Swimming in Temple, Killeen, Waco: Indoor Pools, Lake Beaches | ${NAME}`, "Public pools, water parks, indoor pools open year-round and lake swim beaches in Temple, Killeen, Harker Heights, Copperas Cove, Belton Lake, Stillhouse Hollow and Waco.", swimmingPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Things to Do", "/things-to-do/"], ["Swimming", "/swimming/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: "Pools and swimming spots in Central Texas", itemListElement: LC.swim.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": x.kind === "Lake swim beach" ? "Beach" : "PublicSwimmingPool", name: x.n, url: SITE + "/swimming/#" + x.id, address: { "@type": "PostalAddress", streetAddress: x.where, addressRegion: "TX" } } })) }, ...guideLd("swimming")]);
simple("school-calendars/index.html", "/school-calendars/", `2026-27 School Calendars: Killeen, Temple, Belton, Waco ISD | ${NAME}`, "2026-27 school calendars for the 254: Thanksgiving, winter break, spring break and the last day for Killeen, Temple, Belton, Copperas Cove, Salado, Waco and Midway ISDs.", schoolCalendarsPage(), false, "education", [crumbsLd([["Home", "/"], ["Education", "/education/"], ["School Calendars", "/school-calendars/"]]), ...guideLd("school-calendars")]);
simple("churches/index.html", "/churches/", `Churches in Temple, Killeen, Belton & Waco: Service Times | ${NAME}`, "Find a church in the 254: Sunday service and Mass times, denomination, maps, nursery during service, church schools and Spanish services in Temple, Killeen, Belton and Waco.", churchesPage(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Churches", "/churches/"]]), ...guideLd("churches"), { "@context": "https://schema.org", "@type": "ItemList", name: "Churches in the 254", itemListElement: FA.churches.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": x.denom === "Catholic" ? "CatholicChurch" : "Church", name: x.n, url: x.url, address: x.addr } })) }]);
simple("churches/thanks/index.html", "/churches/thanks/", `Thanks for your church listing | ${NAME}`, "Thanks for sending your church to 254 Texas Insider. We check the times on your church's site and add it to the 254 church directory.", `<div class="page-hero ch-hero"><div class="wrap"><span class="kicker">Thank you</span><h1>We got <span>it</span></h1><p>We'll check your church's times on its website and add it to the list, usually within a week.</p></div></div><section class="block"><div class="wrap narrow"><p class="gf-act"><a class="btn" href="/churches/">Back to churches</a> <a class="btn ghost" href="/daily-bible/">Today's Daily Bible</a></p></div></section>`, true, "things-to-do");
simple("daily-bible/index.html", "/daily-bible/", `Daily Bible Reading, Meaning and Prayer | ${NAME}`, "One Bible chapter a day, starting with Genesis 1: the full King James text, what it means in plain words, and a short daily prayer.", bibleHub(), false, "things-to-do", [crumbsLd([["Home", "/"], ["Daily Bible", "/daily-bible/"]]), ...guideLd("daily-bible")]);
FA.bible.forEach(b => simple("daily-bible/" + b.id + "/index.html", bibleUrl(b), `${b.book} ${b.ch} Meaning, KJV Text and Daily Prayer | ${NAME}`, b.dek, biblePost(b), false, "things-to-do", [crumbsLd([["Home", "/"], ["Daily Bible", "/daily-bible/"], [b.book + " " + b.ch, bibleUrl(b)]]), { "@context": "https://schema.org", "@type": "Article", headline: b.title, description: b.dek, datePublished: b.date, dateModified: b.date, author: { "@type": "Organization", name: NAME, url: SITE + "/" }, publisher: ORG, mainEntityOfPage: SITE + bibleUrl(b), about: { "@type": "Chapter", name: b.book + " " + b.ch, isPartOf: { "@type": "Book", name: "The Holy Bible, King James Version" } }, inLanguage: "en-US" }]));
simple("jobs/index.html", "/jobs/", `Jobs in Killeen, Temple and Waco: Who's Hiring in the 254 | ${NAME}`, "Where to find jobs in Killeen, Temple, Belton, Harker Heights, Copperas Cove and Waco: major employers' official hiring pages, free job-search help and hiring news.", jobsPage(), false, "business", [crumbsLd([["Home", "/"], ["Business", "/business/"], ["Jobs", "/jobs/"]]), ...guideLd("jobs")]);
{ const L = LEDGER(); simple("letters/index.html", "/letters/", `The 254 Ledger: Weekly Letters on the Central Texas Economy | ${NAME}`, "The 254 Ledger by Jake Ruse: a weekly letter every Thursday on manufacturing, capital, infrastructure, workforce and development across Central Texas.",
  `<div class="page-hero"><div class="wrap">${crumbsHtml([["Home", "/"], ["The 254 Ledger", "/letters/"]])}<span class="kicker">Every Thursday</span><h1>The 254 Ledger</h1><p>An independent weekly letter by Jake Ruse on the businesses, industries, capital investment, infrastructure and people shaping Central Texas. Every Thursday, it explains how the regional economy works, where it is headed and what is still uncertain.</p><p><b>Follow the capital. Understand the industry. Study the people. Identify the constraints. Document the opportunities.</b></p></div></div>
<section class="block"><div class="wrap prose">${L.length ? `<div class="rows">${L.map(s => row(s, false, "side")).join("")}</div>` : `<p class="empty">The first issue arrives Thursday, Dec. 3, 2026.</p>`}${LEDGER_SIGNUP}${authorBox(ledgerAuthor(AUTHORS["jake-ruse"]))}</div></section>`, false, null, [crumbsLd([["Home", "/"], ["The 254 Ledger", "/letters/"]]), { "@context": "https://schema.org", "@type": "CollectionPage", name: "The 254 Ledger", url: SITE + "/letters/", isPartOf: { "@id": SITE + "/#website" }, author: { "@type": "Person", name: "Jake Ruse", url: SITE + "/authors/jake-ruse/" } }]); }
simple("authors/jake-ruse/index.html", "/authors/jake-ruse/", `Jake Ruse, author of The 254 Ledger | ${NAME}`, "Jake Ruse is the founder of 254 Texas Insider and the author of The 254 Ledger, a weekly letter on the Central Texas economy.", authorPage("jake-ruse"), false, null, [crumbsLd([["Home", "/"], ["Jake Ruse", "/authors/jake-ruse/"]]), { "@context": "https://schema.org", "@type": "Person", name: "Jake Ruse", url: SITE + "/authors/jake-ruse/", jobTitle: "Founder of 254 Texas Insider; author of The 254 Ledger", description: "Jake Ruse is the founder of 254 Texas Insider and the author of The 254 Ledger, a weekly letter on the Central Texas economy. He holds an MBA.", hasCredential: { "@type": "EducationalOccupationalCredential", credentialCategory: "degree", name: "Master of Business Administration (MBA)" }, knowsAbout: ["Central Texas economy", "Economic development", "Manufacturing", "Commercial real estate", "Commercial HVAC", "Energy"], email: "jake.ruse@254txinsider.com", worksFor: ORG }]);
// weather + traffic pages
simple("weather/index.html", "/weather/", `Central Texas Weather: Temple, Killeen, Waco, Belton Forecast, Radar and Warnings | ${NAME}`, "Live Central Texas weather: current conditions, hourly and 7-day forecasts, radar and National Weather Service warnings for Temple, Belton, Killeen, Harker Heights, Copperas Cove, Waco and the 254.", weatherPage(), false, null, [crumbsLd([["Home", "/"], ["Weather", "/weather/"]])]);
simple("traffic/index.html", "/traffic/", `Central Texas Traffic: I-35, I-14 and Road Closures in Temple, Killeen, Belton and Waco | ${NAME}`, "Live Central Texas traffic map, crashes and lane closures on I-35, I-14/US 190, US 84, SH 317 and SH 6, plus road construction news for Temple, Killeen, Belton and Waco.", trafficPage(), false, null, [crumbsLd([["Home", "/"], ["Traffic", "/traffic/"]])]);
// city, project, search and standards pages
for (const c of CITIES) { const cp = cityPage(c); simple(c.slug + "/index.html", c.url, `${c.name}, TX News: Business, Growth and Development | ${NAME}`, `The latest ${c.name}, Texas news: new businesses, development, real estate and government in ${c.name} and ${c.county} County. Updated daily.`, cp.html, false, null, [crumbsLd([["Home", "/"], [c.name, c.url]]), { "@context": "https://schema.org", "@type": "CollectionPage", name: c.name + " news", url: abs(c.url), about: { "@type": "City", name: c.name + ", Texas" }, publisher: ORG }]); }
simple("top-companies/index.html", "/top-companies/", `Top 254 Companies in the 254: Central Texas Business List | ${NAME}`, "The 254 most important businesses in Central Texas, by county and industry: largest employers, banks, builders and manufacturers in Waco, Temple, Killeen and beyond.", topCoPage(), false, "business", [crumbsLd([["Home", "/"], ["Business", "/business/"], ["Top 254 Companies", "/top-companies/"]]), ...guideLd("top-companies"), { "@context": "https://schema.org", "@type": "ItemList", name: "Top 254 Companies in the 254", numberOfItems: CO.items.length, itemListElement: CO.items.slice().sort(coSort).map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.n, url: SITE + x.url })) }]);
for (const x of CO.items) { const cp = companyPage(x); let t = `${x.n}, ${x.city} TX | Top 254 Companies`; if (t.length > 65) t = `${x.n}, ${x.city} TX`; if (t.length > 65) t = x.n.slice(0, 65); simple("top-companies/" + x.id + "/index.html", x.url, t, `${x.n} in ${x.county === "Multiple" ? "Central Texas" : x.city + ", Texas (" + x.county + " County)"}: ${x.d.replace(/\.?$/, ".")} One of the Top 254 Companies in the 254.`, cp.html, false, "business", [crumbsLd(cp.crumbs), faqLd(cp.faq), cp.org]); }
for (const x of CM.items) { const pp = projectPage(x); simple("coming-to-the-254/" + x.id + "/index.html", x.url, `${x.n} in ${x.city}, TX: ${x.status}${x.eta && x.eta !== "TBA" ? ", " + x.eta : ""} | ${NAME}`, `${x.n} ${x.city}, Texas: ${x.status.toLowerCase()}${x.eta && x.eta !== "TBA" ? ", expected " + x.eta : ""}. ${x.d}`.slice(0, 300), pp.html, false, "business", [crumbsLd(pp.crumbs), faqLd(pp.faq)]); }
const SIDX = ALL.map(s => ({ t: s.title, d: s.dek, c: s.city || "", k: catLabel(s.cat), u: s.url, dt: s.date })).concat(CM.items.map(x => ({ t: x.n, d: x.d, c: x.city, k: "Coming to the 254 · " + x.status, u: x.url, dt: x.hist[x.hist.length - 1][0] })), [{ t: "Top 254 Companies in the 254", d: "The 254 most important businesses in Central Texas, by county and industry", c: "", k: "Business", u: "/top-companies/", dt: "" }], CO.items.map(x => ({ t: x.n, d: x.d, c: x.city, k: "Top 254 Companies · " + x.ind, u: x.url, dt: "" })), SCHOOLS.map(s => ({ t: s.name + " sports", d: "Scores, schedules and playoff status.", c: s.city, k: "Scoreboard", u: s.url, dt: "" })), CITIES.map(c => ({ t: c.name + " news", d: c.blurb, c: c.name, k: "City", u: c.url, dt: "" })), [{ t: "254 Weather Center", d: "Forecast, radar and warnings", c: "", k: "Weather", u: "/weather/", dt: "" }, { t: "254 Traffic", d: "Live traffic map, I-35 and I-14 closures", c: "", k: "Traffic", u: "/traffic/", dt: "" }, { t: "Sip the 254 with Jake Ruse", d: "Wineries, tasting rooms, mead and wine bars in the 254", c: "", k: "Wine", u: "/sip-the-254/", dt: "" }, ...WN.places.map(x => ({ t: x.n, d: x.d, c: x.city, k: "Sip the 254 · " + x.type, u: "/sip-the-254/#" + cmSlug(x.city), dt: "" })), { t: "Golf in the 254", d: "Courses, golf weather, tournaments and tips", c: "", k: "Golf", u: "/golf/", dt: "" }, ...GF.places.map(x => ({ t: x.n, d: x.d, c: x.city, k: "Golf · " + x.type, u: "/golf/#" + x.id, dt: "" })), { t: "Trails & Hiking in the 254", d: "Best hiking trails, waterfalls and family walks", c: "", k: "Trails", u: "/trails/", dt: "" }, ...TR.trails.map(x => ({ t: x.n, d: x.d, c: x.city, k: "Trails · " + x.diff, u: "/trails/#" + x.id, dt: "" })), { t: "Youth Sports in the 254", d: "Sports complexes, league sign-ups and game-day weather", c: "", k: "Youth Sports", u: "/youth-sports/", dt: "" }, ...YS.places.map(x => ({ t: x.n, d: x.d, c: x.city, k: "Youth Sports · " + x.kind, u: "/youth-sports/#" + x.id, dt: "" })), { t: "Holiday Hours in the 254", d: "Holiday trash pickup, city closures, post office, banks and store hours", c: "", k: "Live", u: "/holiday-hours/", dt: "" }, { t: "Free Meals & Food Help", d: "Free holiday meals, hot meals and food pantries", c: "", k: "Help", u: "/food-help/", dt: "" }, { t: "City Services in the 254", d: "Police and fire non-emergency numbers, water, trash, power outages, car registration", c: "", k: "Help", u: "/city-services/", dt: "" }, ...SV.cities.map(x => ({ t: x.n + " city services", d: "Police non-emergency, water, trash and city hall numbers", c: x.n, k: "City Services", u: "/city-services/#" + x.id, dt: "" })), ...HP.pantries.map(x => ({ t: x.n, d: x.kind + ": " + x.hours, c: x.city, k: "Food help", u: "/food-help/#" + x.id, dt: "" })), { t: "Theater & Live Music in the 254", d: "Plays, concerts, symphony, live music and free concerts", c: "", k: "Arts", u: "/arts/", dt: "" }, ...AR.places.map(x => ({ t: x.n, d: x.d, c: x.city, k: "Arts · " + x.kind, u: "/arts/#" + x.id, dt: "" })), { t: "Parks & Splash Pads in the 254", d: "Free splash pads and kids' playgrounds", c: "", k: "Parks", u: "/parks/", dt: "" }, ...PK.parks.map(x => ({ t: x.n, d: x.d, c: x.city, k: x.splash ? "Splash pad" : "Playground", u: "/parks/#" + x.id, dt: "" })), { t: "Where to Stay in the 254", d: "Hotels from boutique to budget", c: "", k: "Lodging", u: "/stay/", dt: "" }, ...LD.hotels.map(x => ({ t: x.n, d: x.d, c: x.city, k: "Lodging · " + x.tier, u: "/stay/#" + x.id, dt: "" })), { t: "Christmas Lights & Holiday Events in the 254", d: "Drive-thru light displays, parades, tree lightings, Santa and holiday markets", c: "", k: "Holidays", u: "/christmas-lights/", dt: "" }, ...HL.displays.map(x => ({ t: x.n, d: x.d, c: x.city, k: "Holidays · " + x.kind, u: "/christmas-lights/#" + x.id, dt: "" })), { t: "Visit Waco", d: "Things to do in Waco: Silos, Mammoth, museums, zoo, itineraries", c: "Waco", k: "Visitors", u: "/visit-waco/", dt: "" }, ...VW.places.map(x => ({ t: x.n, d: x.d, c: "Waco", k: "Visit Waco · " + x.kind, u: "/visit-waco/#" + x.id, dt: "" })), { t: "Moving to Fort Hood", d: "Newcomer guide: passes, housing, schools, car registration", c: "Killeen", k: "Military", u: "/moving-to-fort-hood/", dt: "" }, { t: "Dog Parks in the 254", d: "Off-leash dog parks with hours and rules", c: "", k: "Outdoors", u: "/dog-parks/", dt: "" }, ...LC.dogparks.map(x => ({ t: x.n, d: x.d, c: x.city, k: "Dog park", u: "/dog-parks/#" + x.id, dt: "" })), { t: "Pools & Swimming Spots", d: "Indoor pools, water parks, lake beaches", c: "", k: "Outdoors", u: "/swimming/", dt: "" }, ...LC.swim.map(x => ({ t: x.n, d: x.d, c: x.city, k: x.kind, u: "/swimming/#" + x.id, dt: "" })), { t: "2026-27 School Calendars", d: "Winter break, spring break, last day for every district", c: "", k: "Schools", u: "/school-calendars/", dt: "" }, { t: "Churches in the 254", d: "Service times, Mass times, nursery, church schools, Spanish services", c: "", k: "Faith", u: "/churches/", dt: "" }, ...FA.churches.map(x => ({ t: x.n, d: x.denom + " · " + x.times[0], c: x.city, k: "Church · " + x.denom, u: "/churches/#" + x.id, dt: "" })), { t: "Daily Bible", d: "One chapter a day with meaning and a prayer", c: "", k: "Faith", u: "/daily-bible/", dt: "" }, ...FA.bible.map(b => ({ t: b.title, d: b.sum, c: "", k: "Daily Bible", u: bibleUrl(b), dt: b.date })), { t: "Jobs & Who's Hiring", d: "Major employers and free job-search help", c: "", k: "Jobs", u: "/jobs/", dt: "" }, { t: "Right Now in the 254", d: "Weather alerts, school closings, burn bans, lake levels, power outages", c: "", k: "Live", u: "/right-now/", dt: "" }, { t: "Who Runs the 254", d: "Mayors, city councils, county judges and commissioners, meeting times and public comment", c: "", k: "Government", u: "/local-government/", dt: "" }, ...GV.places.map(p => ({ t: p.name + " " + (p.kind === "county" ? "Commissioners Court" : "City Council"), d: p.head[0] + " " + p.head[1] + " · " + p.meets, c: p.seat, k: "Government", u: "/local-government/#" + p.id, dt: "" })), { t: "Child Care & Daycare in the 254", d: "Licensed daycare centers, Head Start, help paying and free pre-K", c: "", k: "Child Care", u: "/child-care/", dt: "" }, ...DC.centers.map(x => ({ t: x.n, d: x.addr, c: x.city, k: x.hs ? "Child Care · Head Start" : "Child Care · Licensed center", u: "/child-care/#" + x.id, dt: "" })), { t: "Crypto prices", d: "Bitcoin, Ethereum, Solana, XRP", c: "", k: "Markets", u: "/markets/#crypto", dt: "" }]);
pages["search-index.json"] = JSON.stringify(SIDX);
simple("search/index.html", "/search/", `Search | ${NAME}`, `Search ${NAME} stories, openings, schools and cities.`, `<div class="page-hero"><div class="wrap"><span class="kicker">Search</span><h1>Search <span>the 254</span></h1><p>Stories, new openings, schools and cities.</p></div></div>
<section class="block"><div class="wrap"><form class="srch" action="/search/" role="search"><input id="srch-q" name="q" type="search" placeholder="Try: Chick-fil-A, Belton ISD, Temple football, mortgage rates" autofocus><button class="btn" type="submit">Search</button></form><div class="city-nav">${CITIES.map(x => `<a href="${x.url}">${esc(x.name)}</a>`).join("")}</div><p class="sb-upd" id="srch-n"></p><div class="rows" id="srch-out"></div></div></section>`, true);
simple("standards/index.html", "/standards/", `Editorial Standards and Corrections | ${NAME}`, `How ${NAME} sources, labels and corrects its Central Texas news coverage, and how sponsorships are kept separate from news.`, `<div class="page-hero"><div class="wrap"><span class="kicker">About</span><h1>Editorial <span>standards</span></h1><p>How we report, how we label it, and how we fix mistakes.</p></div></div>
<section class="block"><div class="wrap prose">
<h2>Sources come first</h2><p>Every story lists its sources and links to them. Whenever a public record exists, such as a state construction filing, a city council or commissioners court agenda, a development agreement, a court record or an official announcement, we link the record itself, not just a news report about it. Links marked <span class="src-tag">Public record</span> go straight to the original document.</p>
<h2>What our labels mean</h2><ul>${Object.values(BASIS).map(b => `<li><b>${b[0]}:</b> ${b[1]}</li>`).join("")}</ul><p>When we summarize another outlet's reporting, we name and link that outlet, use our own words, and never copy their articles.</p>
<h2>How stories are produced</h2><p>${NAME} is a small, independent publication. We use software tools, including AI, to help research, organize and draft stories, and every story is built from the sources linked at the bottom of it. Nothing is published as fact unless a source supports it, and unconfirmed reports are labeled as unconfirmed.</p>
<h2>Fair and nonpartisan</h2><p>We don't endorse candidates, parties or ballot measures. Government coverage sticks to what was proposed, decided and what it means for residents.</p>
<h2 id="corrections">Corrections</h2><p>If we get something wrong, we fix it and note the correction at the bottom of the story. Spotted an error? Email <a href="mailto:jake.ruse@254txinsider.com">jake.ruse@254txinsider.com</a> or use our <a href="/contact/">contact form</a>, and include the story link.</p>
<h2>Conflicts of interest</h2><p>Founder Jake Ruse works in commercial HVAC and real estate in Central Texas, and 254 Build &amp; Facilities earns money by connecting commercial projects with local contractors. When a story involves a company, project or person he has a business relationship with, the story says so. Those interests never decide what we cover or how.</p>
<h2>Sponsors and advertising</h2><p>Sponsored spots are always labeled "Sponsor spot." Sponsors never pay for coverage, never see stories before they run, and never affect what we report. Lead pages like 254 Build &amp; Facilities are separate from our news coverage.</p>
<h2>Photos, illustrations and graphics</h2><p>Every image is labeled under the picture, so you always know what you are looking at.</p><ul><li><b>AI-generated illustrations of real places.</b> Most of our pictures of 254 businesses, plants, city halls, courthouses and streets are made by ${NAME} with AI image tools, based on the real place, and drawn in our navy-ink style. They are not photographs. Signs, landscaping, cars and other details may differ from the real site, so don't rely on them to check what a property looks like today.</li><li><b>AI-generated representative scenes.</b> For a new restaurant, store, apartment complex, clinic or other project, we often use a general scene of that kind of place, such as a drive-thru row or apartments under construction. Its label says it does not show the specific site or business.</li><li><b>AI-generated artist's concepts.</b> When a plant, park or building has been announced or filed but not built, any picture of it is labeled an artist's concept. It is not the actual building, a finished site or an official project rendering.</li><li><b>Engraved illustrations from photos.</b> Some images are engravings we made from a freely licensed or government file photo. The photographer and license are credited under the image.</li><li><b>Photos.</b> When we run a real photo, it is labeled as a photo and credited.</li></ul><h2>Our illustration standard</h2><p>Our artwork is navy ink on clean white, with burnt orange used sparingly. Every AI-generated image says so in its label, on this site and on our social media posts. We never present an AI image as a photograph, an official rendering or a verified picture of a real property or person, and we don't show recognizable people in AI images. When we have nothing relevant, we run no image rather than a misleading one.</p><h2>The 254 Portrait</h2><p>Our engraved portraits of people are editorial illustrations, not photographs. We draw a real person\u2019s likeness only from a reference photo they or their organization authorized, and we keep their actual features. When we don\u2019t have an authorized photo, we use a symbolic illustration (a microphone for a podcast guest, a courthouse for an official) instead of inventing a face. Every portrait is labeled under the image.</p>
</div></section>`, false, null);
const latest = ALL[0].date;
const urls = [["/", latest, "daily", "1.0"]].concat(SECTIONS.filter(([k]) => k === "latest" || inCat(k).length).map(([k]) => [secUrl(k), (k === "latest" ? ALL : inCat(k))[0].date, "daily", "0.8"]),
  ALL.map(s => [s.url, s.date, "weekly", "0.9", s]), [["/sip-the-254/", latest, "weekly", "0.8"], ["/golf/", latest, "weekly", "0.8"], ["/trails/", latest, "weekly", "0.8"], ["/youth-sports/", latest, "weekly", "0.8"], ["/parks/", latest, "weekly", "0.8"], ["/arts/", latest, "weekly", "0.8"], ["/holiday-hours/", latest, "daily", "0.8"], ["/food-help/", latest, "weekly", "0.8"], ["/city-services/", latest, "monthly", "0.8"], ["/stay/", latest, "weekly", "0.8"], ["/child-care/", latest, "weekly", "0.8"], ["/local-government/", latest, "weekly", "0.8"], ["/christmas-lights/", latest, "daily", "0.8"], ["/visit-waco/", latest, "weekly", "0.8"], ["/moving-to-fort-hood/", latest, "monthly", "0.7"], ["/right-now/", latest, "daily", "0.7"], ["/dog-parks/", latest, "monthly", "0.7"], ["/swimming/", latest, "monthly", "0.7"], ["/school-calendars/", latest, "monthly", "0.8"], ["/jobs/", latest, "weekly", "0.7"], ["/churches/", latest, "weekly", "0.8"], ["/daily-bible/", latest, "daily", "0.7"], ...FA.bible.map(b => [bibleUrl(b), b.date, "monthly", "0.5"]), ["/authors/jake-ruse/", latest, "weekly", "0.5"], ["/weather/", latest, "daily", "0.9"], ["/traffic/", latest, "daily", "0.8"], ...CITIES.map(c => [c.url, latest, "daily", "0.9"]), ["/coming-to-the-254/", latest, "daily", "0.9"], ...CM.items.map(x => [x.url, x.hist[x.hist.length - 1][0], "weekly", "0.7"]), ["/top-companies/", CO.updated, "weekly", "0.9"], ...CO.items.map(x => [x.url, CO.updated, "monthly", "0.6"]), ["/standards/", latest, "monthly", "0.4"], ["/advertise/", latest, "monthly", "0.5"], ["/scoreboard/", latest, "daily", "0.8"], ...SCHOOLS.filter(sc => !schoolPage(sc).noindex).map(sc => [sc.url, latest, "daily", "0.6"]), ["/home-pros/", latest, "weekly", "0.7"], ["/build/", latest, "weekly", "0.7"], ["/about/", latest, "monthly", "0.4"], ["/contact/", latest, "monthly", "0.4"]]);
pages["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(([u, d, f, p, s]) => `<url><loc>${abs(u)}</loc><lastmod>${d}</lastmod><changefreq>${f}</changefreq><priority>${p}</priority>${s && s.art ? `<image:image><image:loc>${abs(s.art)}</image:loc></image:image>` : ""}</url>`).join("\n")}
</urlset>
`;
const now = Date.now(), recent = ALL.filter(s => now - Date.parse(iso(s.date)) < 2 * 864e5);
pages["news-sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${(recent.length ? recent : ALL.slice(0, 10)).map(s => `<url><loc>${abs(s.url)}</loc><news:news><news:publication><news:name>${NAME}</news:name><news:language>en</news:language></news:publication><news:publication_date>${iso(s.date)}</news:publication_date><news:title>${esc(s.title)}</news:title></news:news></url>`).join("\n")}
</urlset>
`;
const rfc = d => new Date(Date.parse(iso(d))).toUTCString();
pages["rss.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
<channel><title>${NAME}</title><link>${SITE}/</link><description>${esc(DESC)}</description><language>en-us</language><lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
<atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>
<image><url>${SITE}/assets/logo.webp</url><title>${NAME}</title><link>${SITE}/</link></image>
${ALL.map(s => `<item><title>${esc(s.title)}</title><link>${abs(s.url)}</link><guid isPermaLink="true">${abs(s.url)}</guid><pubDate>${rfc(s.date)}</pubDate><category>${esc(SEC[s.cat].name)}</category><description>${esc(s.dek)}</description>${s.art ? `<media:content url="${abs(s.art)}" medium="image" width="1200" height="675"/>` : ""}</item>`).join("\n")}
</channel></rss>
`;
pages["llms.txt"] = `# ${NAME}

> Independent news for Central Texas (the 254 area code): business and economic development, growth, real estate, government, schools and workforce, sports, things to do and community news across Bell, McLennan, Coryell and Lampasas counties, including Waco, Temple, Killeen, Belton, Harker Heights and Copperas Cove. Every story is built from public records and links its sources.

## Key pages
- [Latest news](${SITE}/latest/): newest stories across all sections
- [Business](${SITE}/business/) and [Growth](${SITE}/growth/): openings, expansions, development and infrastructure in Central Texas
- [Real Estate](${SITE}/real-estate/): 254 Housing Dashboard (mortgage rates, Killeen-Temple and Waco home prices), payment calculator, property tax and homestead guide
- [Government](${SITE}/government/) and [We the People](${SITE}/we-the-people/): city, county and school board news and plain-English civic explainers
- [Sports](${SITE}/sports/): Baylor, UMHB, Temple College, Tarleton and high school sports
- [Coming to the 254](${SITE}/coming-to-the-254/): every announced opening, closing and major project in Central Texas with status and expected dates
- [Top 254 Companies in the 254](${SITE}/top-companies/): the ${CO.items.length} most important businesses in Central Texas (${CO_COUNTIES.filter(c => CO.items.some(x => x.county === c)).join(", ")} counties), by county and industry, each with its own page, official site or source, and our coverage. Not ranked; no company pays to be listed. Updated ${CO.updated}.
- [254 Scoreboard](${SITE}/scoreboard/): Central Texas high school and college scores, schedules and playoff tracker for boys and girls sports
- [Things to Do](${SITE}/things-to-do/): weekend events and go-to spots in Temple, Belton, Salado and Waco
- [254 Home Pros](${SITE}/home-pros/): request a local home service pro (AC, plumbing, roofing, foundation and more)
- [Biggest Projects of 2026](${SITE}/biggest-projects-2026/): the largest development and industrial projects in the 254, ranked by dollar value from public records
- [254 Incentive Tracker](${SITE}/incentives/): tax abatements, Chapter 380/381 agreements, EDC grants and state awards for Central Texas companies, with jobs, investment and record links
- [Largest Employers in the 254](${SITE}/largest-employers/): top employers by city with employee counts from official city financial reports
- [Aerospace and Space in the 254](${SITE}/aerospace/): SpaceX's McGregor rocket engine test site, L3Harris Waco aircraft modification center, SeAH Superalloy Temple, MarathonNorco and Howmet in Waco, with jobs, investment, incentives and latest news
- [Confidential tips](${SITE}/tips/): send a business tip
- [254 Build & Facilities](${SITE}/build/): commercial project requests, public bid board and facility manager resources
- City pages: ${CITIES.map(c => `[${c.name}](${SITE}${c.url})`).join(", ")}
- [Sip the 254](${SITE}/sip-the-254/): Jake Ruse's guide to Central Texas wineries, tasting rooms and wine bars, plus the fine-wine market
- [Golf in the 254](${SITE}/golf/): Central Texas golf courses, golf weather, tournament calendar, and tips for beginners and advanced players
- [Trails & Hiking](${SITE}/trails/): ${TR.trails.length} Central Texas hiking trails (Cameron Park, Miller Springs, Chalk Ridge Falls, Dana Peak, Mother Neff and more) with length, difficulty, shade and water, "Best for" picks, closures, a heat check and FAQs
- [Youth Sports in the 254](${SITE}/youth-sports/): ${YS.places.length} youth sports complexes for softball, baseball, tee ball, soccer and football (including Parsons Sports Ranch in Clifton), city league sign-up links, admission and cooler rules, a weekend game-day forecast and FAQs
- [Holiday Hours in the 254](${SITE}/holiday-hours/): ${HP.holiday.label} trash and recycling pickup changes, city office and library closures, HOP transit, post office, bank and store hours for Temple, Killeen, Belton, Harker Heights, Copperas Cove and Waco, from official sources
- [City Services in the 254](${SITE}/city-services/): police, fire and animal control non-emergency numbers, water, trash, nearest ER and car registration for ${SV.cities.length} cities and ${SV.counties.length} counties, from official city and county pages
- [Free Meals & Food Help](${SITE}/food-help/): ${HP.meals.length} free holiday meals and ${HP.pantries.length} food pantries and hot-meal sites in the 254 with hours and ID rules, plus 2-1-1 and the Central Texas Food Bank finder
- [Theater & Live Music](${SITE}/arts/): ${AR.places.length} theaters, campus stages, symphony and band groups, live music venues, arenas, free concert series and kids' arts classes in Temple, Belton, Killeen, Harker Heights, Salado and Waco, with links to each season and ticket page, a 60-day "what's on" list and FAQs
- [Parks & Splash Pads](${SITE}/parks/): ${PK.parks.filter(x => x.splash).length} free splash pads and ${PK.parks.filter(x => !x.splash).length} kids' playgrounds in Temple, Belton, Killeen, Harker Heights and Waco with seasons, hours, covered/toddler/accessible details, pavilion rentals and FAQs
- [Where to Stay](${SITE}/stay/): ${LD.hotels.length} hotels and inns in Waco, Temple, Killeen, Harker Heights and Salado, grouped upscale, mid-range and budget, with direct (non-affiliate) booking links and FAQs
- [Who Runs the 254](${SITE}/local-government/): mayors, city councils, county judges and commissioners for Temple, Killeen, Waco, Belton, Harker Heights, Copperas Cove and Bell, McLennan, Coryell and Lampasas counties (from official city and county sites, updated ${GV.updated}), with meeting times, how to watch, public comment rules and upcoming changes
- [Child Care](${SITE}/child-care/): all ${DC.centers.length} state-licensed child care centers in the 254 (Texas HHSC data, updated ${DC.updated}) with hours, ages, scholarships, directions and state inspection record links, plus Head Start, child care scholarships, free pre-K and Fort Hood options, and FAQs
- [Christmas Lights & Holiday Events](${SITE}/christmas-lights/): ${HL.displays.length} 2026 light displays and festivals (Nature in Lights at Fort Hood, Wild Lights at Cameron Park Zoo, Christmas at the Silos, Temple's Merry & Bright tour, Harker Heights Frost Fest) plus parades, tree lightings, Santa and holiday markets across the 254, with confirmed-or-not date labels and FAQs
- [Visit Waco](${SITE}/visit-waco/): things to do in Waco with hours and prices from official sites (Magnolia Silos, Waco Mammoth National Monument, Dr Pepper Museum, Cameron Park Zoo, Mayborn Museum, Texas Ranger Museum), free things to do, itineraries and FAQs
- [Moving to Fort Hood](${SITE}/moving-to-fort-hood/): newcomer guide to Fort Hood (renamed from Fort Cavazos in 2025): visitor passes, housing, Killeen ISD schools, child care, Texas car registration and FAQs
- [Right Now in the 254](${SITE}/right-now/): live National Weather Service alerts plus school closing, burn ban, lake level, power outage and road condition links for Central Texas
- [Dog Parks in the 254](${SITE}/dog-parks/): ${LC.dogparks.length} public off-leash dog parks (Killeen, Harker Heights, Temple, Copperas Cove, Nolanville) with hours, small-dog areas and rules from each city; notes that Waco has no public dog park since Sept. 2024
- [Pools & Swimming Spots](${SITE}/swimming/): ${LC.swim.length} pools, water parks, year-round indoor pools (Waco, Temple) and Corps of Engineers lake swim beaches (Belton Lake, Stillhouse Hollow, Lake Waco) with seasons and fees
- [2026-27 School Calendars](${SITE}/school-calendars/): Thanksgiving, winter break, return dates, spring break and last day for Killeen, Temple, Belton, Copperas Cove, Salado, Waco and Midway ISDs
- [Jobs & Who's Hiring](${SITE}/jobs/): official hiring pages for the 254's major employers (Fort Hood civilian, VA, Baylor Scott & White, school districts, colleges, cities) plus free workforce help
- [Churches in the 254](${SITE}/churches/): ${FA.churches.length} churches in Temple, Belton, Killeen, Harker Heights, Copperas Cove, Salado and Waco with denomination, service and Mass times, nursery, church schools and Spanish services, each checked on the church's own site
- [Daily Bible](${SITE}/daily-bible/): one chapter a day from Genesis 1 (KJV text) with a plain-language explanation and a daily prayer
- [254 Weather Center](${SITE}/weather/): NWS forecasts, radar and warnings for Central Texas cities
- [254 Traffic](${SITE}/traffic/): live traffic map, closures and road projects
- [Editorial standards](${SITE}/standards/): sourcing, labels and corrections
- [About](${SITE}/about/): who we are and how we report

## Recent stories
${ALL.slice(0, 25).map(s => `- [${s.title}](${abs(s.url)}): ${s.dek}`).join("\n")}
`;
pages["robots.txt"] = `User-agent: *
Allow: /
Disallow: /thanks/

# AI search and answer engines are welcome. Guide summaries: ${SITE}/llms.txt
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: Google-Extended
User-agent: Applebot-Extended
Allow: /
Disallow: /thanks/

Sitemap: ${SITE}/sitemap.xml
Sitemap: ${SITE}/news-sitemap.xml
`;
pages["_redirects"] = [
  "/story.html id=:id /news/:id/ 301!",
  "/section.html s=:s /:s/ 301!",
  "/section.html /latest/ 301!",
  "/we-the-people.html /we-the-people/ 301!",
  "/about.html /about/ 301!",
  "/contact.html /contact/ 301!",
  "/thanks.html /thanks/ 301!"
].join("\n") + "\n";

pages["google87e94f914aca1841.html"] = "google-site-verification: google87e94f914aca1841.html";

// ---------- Favicon + IndexNow ----------
pages["favicon.ico"] = fs.readFileSync(path.join(ROOT, "assets/favicon.ico"));
// iPhones and iPads ask for these two root files by name.
pages["apple-touch-icon.png"] = pages["apple-touch-icon-precomposed.png"] = fs.readFileSync(path.join(ROOT, "assets/apple-touch-icon.png"));
pages["downloads/fort-hood-newcomer-checklist.pdf"] = fs.readFileSync(path.join(ROOT, "assets/fort-hood-newcomer-checklist.pdf"));
const INDEXNOW_KEY = "19b39877ed65d171633716bf08e1de04";
pages[INDEXNOW_KEY + ".txt"] = INDEXNOW_KEY;
// ---------- FOCUS: drop cut sections and guides, redirect their old addresses ----------
{ const cut = f => CUT_PATHS.some(p => f.startsWith(p + "/"));
  for (const f of Object.keys(pages)) if (cut(f)) delete pages[f];
  pages["sitemap.xml"] = pages["sitemap.xml"].replace(/<url><loc>([^<]+)<\/loc>.*?<\/url>\n?/g, (m, u) => cut(u.replace(SITE + "/", "")) ? "" : m);
  pages["llms.txt"] = pages["llms.txt"].split("\n").filter(l => !CUT_PATHS.some(p => l.includes(SITE + "/" + p + "/"))).join("\n");
  pages["_redirects"] += CUT_PATHS.map(p => `/${p} / 301\n/${p}/* / 301`).join("\n") + "\n" + CUT_STORIES.map(id => `/news/${id}/ / 301`).join("\n") + "\n" + Object.entries(REMOVED_STORIES).map(([id, to]) => `/news/${id}/ ${to} 301`).join("\n") + "\n";
  for (const k of Object.keys(GUIDES)) if (CUT_PATHS.some(p => GUIDES[k].url.startsWith("/" + p + "/"))) delete GUIDES[k];
}
// ---------- SEO / AEO / GEO check: runs on every build ----------
{ const warn = [], dec = t => t.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const smUrls = new Set([...pages["sitemap.xml"].matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(SITE, "")));
  const add = [];
  for (const [f, h] of Object.entries(pages)) {
    if (!f.endsWith(".html") || f.startsWith("google") || f === "404.html") continue;
    if (/name="robots" content="noindex/.test(h)) continue;
    const url = "/" + f.replace(/index\.html$/, ""), art = /og:type" content="article"/.test(h);
    const t = dec((h.match(/<title>([^<]*)<\/title>/) || [])[1] || ""), d = dec((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
    if (!t) warn.push(url + ": no title"); else if (t.length > 65 && art) warn.push(`${url}: story title ${t.length} chars (add a short seo: field, 65 max)`); else if (t.length > 65) warn.push(`${url}: title ${t.length} chars (add a TITLE_SHORT entry)`);
    if (d.length < 70 || d.length > 160) warn.push(`${url}: description ${d.length} chars`);
    if (!h.includes('rel="canonical"')) warn.push(url + ": no canonical");
    const h1 = (h.match(/<h1[\s>]/g) || []).length; if (h1 !== 1) warn.push(`${url}: ${h1} h1 tags`);
    for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { warn.push(url + ": broken JSON-LD"); } }
    if (/class="cm-grid/.test(h) && !/"FAQPage"/.test(h)) warn.push(url + ": guide page without FAQs (add it to GUIDES)");
    if (!smUrls.has(url)) add.push(url);
  }
  if (add.length) { pages["sitemap.xml"] = pages["sitemap.xml"].replace("</urlset>", add.map(u => `<url><loc>${SITE}${u}</loc><lastmod>${latest}</lastmod></url>`).join("\n") + "\n</urlset>"); console.log("SEO check: added to sitemap:", add.join(", ")); }
  const llms = pages["llms.txt"] || "";
  for (const g of Object.values(GUIDES)) if (!llms.includes(SITE + g.url)) warn.push(g.url + ": missing from llms.txt");
  if (DATA_ERRORS.length) { warn.unshift(...DATA_ERRORS); process.exitCode = 1; }
  console.log(`SEO check: ${warn.length ? warn.length + " to fix" : "all pages pass"}`); warn.forEach(w => console.log("  - " + w));
}

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
for (const [f, c] of Object.entries(pages)) { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, c); }
fs.cpSync(path.join(ROOT, "assets"), path.join(OUT, "assets"), { recursive: true });
if (Object.keys(PMAN).length) { fs.mkdirSync(path.join(OUT, "assets/portraits"), { recursive: true }); for (const id of Object.keys(PMAN)) { for (const sfx of ["", "-icon"]) { const f = path.join(ACACHE, "portraits", id + sfx + ".webp"); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(OUT, "assets/portraits", id + sfx + ".webp")); } } }
for (const id of Object.keys(AMAN)) { const f = path.join(ACACHE, id + ".webp"), sm = path.join(ACACHE, id + "-sm.webp"); if (fs.existsSync(f) && (!hasArt(id) || AMAN[id].kind === "ai-engraving" || AMAN[id].kind === "jake-drawing")) fs.copyFileSync(f, path.join(OUT, "assets/art", id + ".webp")); if (fs.existsSync(sm)) fs.copyFileSync(sm, path.join(OUT, "assets/art", id + "-sm.webp")); const og = path.join(ACACHE, id + "-og.jpg"); if (fs.existsSync(og)) { fs.mkdirSync(path.join(OUT, "assets/og"), { recursive: true }); fs.copyFileSync(og, path.join(OUT, "assets/og", id + ".jpg")); } }
console.log("Built", Object.keys(pages).length, "files,", ALL.length, "stories");
// Tell Bing and other IndexNow search engines about new and updated pages (Netlify production builds only).
if (process.env.NETLIFY === "true" && process.env.CONTEXT === "production") {
  const since = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
  const urls = [...new Set(["/", "/latest/", ...ALL.filter(s => s.date >= since).map(s => s.url), ...CM.items.filter(x => (x.hist ? x.hist[x.hist.length - 1][0] : x.added) >= since).map(x => x.url), ...Object.values(GUIDES).map(g => g.url)])].map(u => SITE + u);
  fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: SITE.replace(/^https?:\/\//, ""), key: INDEXNOW_KEY, keyLocation: SITE + "/" + INDEXNOW_KEY + ".txt", urlList: urls }), signal: AbortSignal.timeout(10000) })
    .then(r => console.log("IndexNow:", r.status, urls.length, "URLs")).catch(e => console.log("IndexNow skipped:", e.message));
}
