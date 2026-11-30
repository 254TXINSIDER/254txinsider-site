// The 254 Portrait registry. One entry per person we draw.
// Fields: id (url-safe), name, title, org, kind (executive | official | entrepreneur | community | worker | athlete | guest),
//   co (optional Top 254 company id, shows the portrait on that company's page), photo (optional file in assets/people/),
//   auth (REQUIRED with a photo: who authorized it and when, e.g. "Provided by subject, 2026-12-01"), credit (optional photo credit).
// Rules: a likeness is drawn ONLY from a photo listed here with "auth". No photo or no auth = a symbolic emblem, never an invented face.
// Stories list people with s.people: ["id", ...]. Every portrait is labeled as an editorial illustration on the site.
window.PEOPLE = { items: [
  { id: "jake-ruse", name: "Jake Ruse", title: "Founder of 254 Texas Insider; author of The 254 Ledger", org: "254 Texas Insider", kind: "entrepreneur", photo: "jake-ruse.png", auth: "Provided by Jake Ruse (the subject), Nov. 29, 2026" }
] };
