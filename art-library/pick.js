// Picks one of Jake's drawings (art-library/) for a story. Used by art.js for the website and by the social task.
// Order: 1) art-library/story-map.json (story id -> file, set by hand), 2) the drawing of the exact place in the
// story's own city, 3) a no-brand generic scene that matches the type of story (any city), 4) only when asked
// (fallback = true), a general scene for the story's city. Returns { file, label, kind, how } or null.
const fs = require("fs"), path = require("path");
const DIR = __dirname;
const IDX = JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8")).items;
let MAP = {}; try { MAP = JSON.parse(fs.readFileSync(path.join(DIR, "story-map.json"), "utf8")); } catch (e) {}

// Exact places: file -> words that must appear in the story's title, dek or id. Drawings that are only for special
// cases (police, schools, stadium, zoo, 2nd and Clay, the logo drive-thru row) are left out on purpose: set them by
// hand in story-map.json when a story truly fits.
const PLACE = {
  "temple/temple-college.jpg": /temple college/i,
  "temple/meta-temple-data-center.jpg": /\bmeta\b/i,
  "temple/mclane-company.jpg": /mclane company|mclane grocery|mclane'?s distribution/i,
  "temple/baylor-scott-white-temple.jpg": /baylor scott (&|and) white/i,
  "temple/wilsonart-wilson-center.jpg": /wilsonart/i,
  "temple/bell-county-annex.jpg": /bell county (commission|budget|tax|commissioners)/i,
  "temple/temple-edc-santa-fe-plaza.jpg": /temple (edc|economic development)/i,
  "temple/temple-public-library.jpg": /temple (public )?library/i,
  "temple/temple-city-hall.jpg": /temple (city )?council|temple city hall|reinvestment zone|tax abatement/i,
  "temple/temple-fire-central.jpg": /temple fire (station|department)(?! (no\.? )?(9|12))/i,
  "temple/east-penn-temple.jpg": /east penn/i,
  "temple/sesajal-temple.jpg": /sesajal/i,
  "temple/seah-temple.jpg": /seah/i,
  "temple/temple-historic-district.jpg": /historic district/i,
  "temple/temple-new-homes.jpg": /home prices|new homes?|mortgage rates|housing market/i,
  "temple/i-35-temple.jpg": /\bi-35\b.*temple|temple.*\bi-35\b/i,
  "temple/bucees-temple.jpg": /buc-?ee'?s/i,
  "temple/walmart-dc-temple.jpg": /walmart distribution/i,
  "temple/niagara-temple.jpg": /niagara/i,
  "temple/reynolds-temple.jpg": /reynolds/i,
  "temple/bnsf-temple.jpg": /\bbnsf\b/i,
  "temple/performance-food-temple.jpg": /performance food/i,
  "temple/extraco-temple.jpg": /extraco/i,
  "temple/temple-mall.jpg": /temple mall/i,
  "temple/temple-airport.jpg": /draughon|temple (regional )?airport/i,
  "temple/synergy-park-temple.jpg": /synergy park|industrial park/i,
  "temple/rowan-data-center-temple.jpg": /\browan\b/i,
  "temple/santa-fe-depot-temple.jpg": /santa fe depot|railroad and heritage museum/i,
  "temple/hawn-hotel-temple.jpg": /hawn hotel/i,
  "temple/texell-temple.jpg": /texell/i,
  "temple/loop-363-road-work.jpg": /loop 363/i,
  "temple/fire-station-9-site.jpg": /fire station (no\.? )?9\b/i,
  "temple/fire-station-12-site.jpg": /fire station (no\.? )?12\b/i,
  "temple/green-hollow-drive.jpg": /green hollow/i,
  "temple/texas-hydraulics.jpg": /texas hydraulics/i,
  "temple/lane-enterprises.jpg": /lane enterprises/i,
  "temple/lock-joint-tube.jpg": /lock joint/i,
  "temple/mcguire-transportation.jpg": /mcguire/i,
  "temple/clem-mikeskas.jpg": /mikeska/i,
  "temple/ttec-temple.jpg": /\bttec\b/i,
  "temple/acer-temple.jpg": /\bacer\b/i,
  "temple/novolex-temple.jpg": /novolex|pactiv/i,
  "waco/alico-building.jpg": /alico/i,
  "waco/viteks-bbq.jpg": /vitek/i,
  "waco/greater-waco-chamber.jpg": /waco chamber|greater waco/i,
  "waco/waco-airport.jpg": /waco (regional )?airport/i,
  "waco/balcones-distilling.jpg": /balcones/i,
  "waco/hotel-1928.jpg": /hotel 1928/i,
  "waco/mcc.jpg": /mclennan community college|\bmcc\b/i,
  "waco/tstc-waco.jpg": /\btstc\b|texas state technical/i,
  "waco/central-national-bank.jpg": /central national bank/i,
  "waco/magnolia-silos.jpg": /magnolia/i,
  "waco/texas-farm-bureau.jpg": /farm bureau/i,
  "waco/baylor-pat-neff.jpg": /baylor university|seventh (&|and) james/i,
  "waco/ascension-providence.jpg": /providence/i,
  "waco/bsw-hillcrest.jpg": /hillcrest/i,
  "waco/caterpillar-waco.jpg": /caterpillar/i,
  "waco/refresco-waco.jpg": /refresco/i,
  "waco/envases-waco.jpg": /envases/i,
  "waco/cargill-waco.jpg": /cargill/i,
  "waco/l3harris-waco.jpg": /l3harris/i,
  "waco/amazon-waco.jpg": /amazon/i,
  "waco/electrolit-waco.jpg": /electrolit/i,
  "waco/waco-new-homes.jpg": /home prices|new homes?|mortgage rates|housing market/i,
  "waco/richland-mall.jpg": /richland mall/i,
  "waco/central-texas-marketplace.jpg": /central texas marketplace/i,
  "waco/sh6-twin-bridges.jpg": /twin bridges|lake waco/i,
  "waco/i-35-waco.jpg": /\bi-35\b/i,
  "waco/barrons-branch.jpg": /barron'?s branch/i,
  "waco/downtown-austin-avenue.jpg": /austin avenue|hippodrome/i,
  "waco/mclennan-courthouse.jpg": /mclennan county (commission|budget|tax|commissioners)/i,
  "waco/waco-city-hall.jpg": /waco (city )?council|waco city hall/i,
  "waco/mars-wrigley.jpg": /\bmars\b/i,
  "killeen/killeen-fort-hood-airport.jpg": /killeen[- ]fort hood regional airport|killeen (regional )?airport|\bgrk\b/i,
  "killeen/central-texas-college.jpg": /central texas college.*(\$|bond|budget|construction|campus project|workforce|filing)|(\$|bond|budget|construction|workforce|filing).*central texas college/i,
  "killeen/tamuct.jpg": /\bthe forge\b|(texas a&m[- ]central texas|\btamuct\b).*(\$|construction|renovation|campus project|workforce|filing)|(\$|construction|renovation|workforce|filing).*(texas a&m[- ]central texas|\btamuct\b)/i,
  "killeen/fort-hood-bernie-beck-gate.jpg": /fort hood (contract|construction|project|economic impact|payroll|jobs)/i,
  "killeen/downtown-killeen.jpg": /downtown killeen/i,
  "killeen/bell-county-killeen-annex.jpg": /killeen annex/i,
  "killeen/killeen-city-hall.jpg": /killeen (city )?council|killeen city hall|killeen impact fee/i
};
// Story types -> no-brand scenes that fit any city.
const GENERIC = [
  [/\bbank\b|credit union/i, null, "generic/construction-crane.jpg"],
  [/apartment|student housing|multifamily|units\b/i, /under construction|filed|plans?|build/i, "generic/apartments-under-construction.jpg", "generic/apartments-finished.jpg"],
  [/fuel|gas station|convenience store|travel center/i, null, "generic/gas-station-convenience.jpg"],
  [/restaurant|drive-thru|burger|chicken|whataburger|chick-fil-a|panda express|waffle house|taco|coffee|7 brew|sonic|mcdonald|starbucks|pizza|bbq|barbecue|cafe|bakery|cookies/i, null, "generic/drive-thru-row-blank.jpg"],
  [/medical office|clinic|eye care|retina|dental|urgent care|physician|surgery center/i, null, "generic/medical-office.jpg"],
  [/hotel|motel|inn\b|suites/i, null, "generic/hotel-row.jpg"],
  [/dealership|chevrolet|toyota|ford|auto group|car lot/i, null, "generic/car-dealership.jpg"],
  [/retail center|shopping center|strip center|shell retail|lease space/i, null, "generic/strip-retail-center.jpg"],
  [/warehouse|distribution center|manufacturing building|industrial building|trailer|logistics/i, null, "generic/warehouse-docks.jpg"],
  [/construction|files? \$|state filing|groundbreaking|renovation/i, null, "generic/construction-crane.jpg"]
];
const GENERAL = { Temple: ["temple/temple-city-sign.jpg", "temple/downtown-temple.jpg", "temple/temple-water-tower.jpg", "temple/downtown-temple-main-street.jpg"], Waco: ["waco/waco-entry-sign.jpg", "waco/waco-water-tower.jpg", "waco/downtown-austin-avenue.jpg", "waco/brazos-riverfront-skyline.jpg"], Killeen: ["killeen/killeen-welcome-sign.jpg", "killeen/greetings-from-killeen-mural.jpg", "killeen/downtown-killeen.jpg"] };

const byFile = Object.fromEntries(IDX.map(i => [i.file.replace(/^art-library\//, ""), i]));
const item = (f, how) => { const i = byFile[f]; if (!i) return null; return { file: path.join(DIR, f), rel: "art-library/" + f, label: i.label, kind: /concept/i.test(i.label) ? "concept" : i.city === "Any" ? "generic" : "place", how }; };
const hashPick = (id, arr) => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return arr[h % arr.length]; };

function pick(s, { fallback = false } = {}) {
  if (MAP[s.id]) return MAP[s.id] === "none" ? null : item(MAP[s.id], "map");
  const text = [s.title, s.hed, s.dek, s.id.replace(/-/g, " ")].filter(Boolean).join(" ");
  const city = (s.city || "").trim(), folder = city.toLowerCase();
  for (const [f, re] of Object.entries(PLACE)) if (f.startsWith(folder + "/") && re.test(text)) return item(f, "place");
  for (const [re, re2, a, b] of GENERIC) if (re.test(text)) return item(b && re2 && !re2.test(text) ? b : a, "generic");
  if (fallback && GENERAL[city]) return item(hashPick(s.id, GENERAL[city]), "general");
  return null;
}
module.exports = { pick };

if (require.main === module) { // node art-library/pick.js : prints what each live story would get
  const vm = require("vm"), sb = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(DIR, "../assets/stories.js"), "utf8"), sb);
  for (const s of sb.window.STORIES.filter(x => /business|growth|real-estate|markets|government/.test(x.cat)).slice(0, +process.argv[2] || 60)) { const p = pick(s, { fallback: true }); console.log((p ? p.how.padEnd(8) + p.rel : "-       none").padEnd(60), s.city, "|", s.title.slice(0, 70)); }
}
