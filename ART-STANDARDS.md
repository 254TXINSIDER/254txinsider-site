# 254 Texas Insider: house art standard

Locked by Jake Ruse, November 2026. This is the permanent artistic identity of 254 Texas Insider. Every illustration, portrait and social card follows it. Do not experiment with other styles; refine this one.

## The look
- Deep navy ink (#16243d) on pure white. No parchment, aging, distressing, frames, boxes or color insets.
- Engraving technique: intricate stippling, fine crosshatching and line work with real depth, perspective and light.
- Burnt orange (#b54c17) only as a restrained accent inside the art, where the source has warm color.
- Each picture should feel individually commissioned for a prestigious independent newspaper, recognizable as 254 Texas Insider even without the logo.
- Contemporary Central Texas subjects: buildings, people at work, technology, landscapes, institutions. Authentic regional elements when relevant (limestone, live oaks, the Brazos and Leon rivers, courthouse squares, I-35, Fort Hood, lakes), but no repetitive cowboy imagery or regional stereotypes.
- Never: generic vector graphics, simple architectural diagrams, stock-photo looks, cartoons, forced number callouts.

## Subject styles (one engraving family, nine voices)
business, government, manufacturing, infrastructure, sports, community, real estate, history, leadership. Defined in engraver.js; art.js picks one from the story's subject. Base styles: copperplate, woodcut, architectural, stipple, technical.

## The 254 Portrait
- Head-and-shoulders, stipple face, crosshatched clothing, ink line work, clean white background. Circles only for small profile icons.
- A real person's likeness comes ONLY from an authorized reference photo (from the person, their organization's press kit, or written permission), recorded in assets/people.js with an `auth` note. Preserve the actual likeness; never invent a face.
- No authorized photo: a symbolic emblem, labeled as such.
- Every portrait is labeled as an editorial illustration.

## Honesty and labels
- Every image carries a label: AI-generated illustration, engraved file photo (with credit and license), representative illustration (does not depict this event, place or people), or 254 Portrait.
- Never present an illustration as a photograph, an official rendering or a verified depiction of a real property, event or person.
- When nothing relevant exists to draw from, run no image rather than a generic or wrong one.

## Where art comes from (in order)
1. A commissioned AI illustration made for the story: assets/art/<story-id>.webp
2. A series image for a recurring column: assets/art/series/<name>.webp
3. A real photo we are allowed to use, listed in assets/art-sources.js, always redrawn as an engraving (never shown as a raw photo):
   - press-kit or newsroom photos that a company, city, school district, college or EDC published for media use (credit them, e.g. "provided by City of Temple");
   - U.S. federal government photos (public domain: Navy, Army/Fort Hood, NASA, NPS, etc.);
   - freely licensed Wikimedia Commons photos (CC0, PD, CC BY, CC BY-SA only);
   - Jake's own photos.
   Never news-outlet, TV station, team, Facebook or Google Images photos, not even redrawn or altered: an engraving of someone else's photo is still a copy of it.
4. The story's own AI drawing made from its scene's scene in assets/art-prompts.js (ai-art.js: Cloudflare Workers AI, FLUX.2 klein, free daily allowance; needs the Netlify environment variables CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN). Drawn once, kept in the build cache and Netlify Blobs, then engraved and labeled "AI-generated illustration".
5. A closely matching generic AI illustration from the library (strict keyword match, labeled representative)
6. No image, and the story is listed in the build log as needing art

All sources are engraved automatically by art.js into the house style.

## AI image prompt (for ChatGPT or the OpenAI API)
Create a wide 16:9 editorial illustration: a detailed pencil-and-ink drawing with a light watercolor wash on a pure white background. Realistic perspective, depth and lighting with strong lights and darks, contemporary Central Texas setting. People are generic and seen mostly from the side or behind; no recognizable real people. No text, lettering, logos, team marks or brand names. No border, frame or inset pictures. No cowboy hats or Western clichés unless the story is about them. Leave the bottom-right corner simple. Scene: [one or two sentences specific to the story].

## Performance at scale
- Engravings are cached by a key (engine version + style + source). Only new or changed stories are engraved; unchanged ones are reused (about 0.3 s for the whole archive).
- The Netlify plugin in netlify/plugins/art-cache keeps the cache between builds.
- Bump ENGINE_VERSION in engraver.js only when the house look changes; the next build then redraws everything once.
- Output: 1200x675 WebP (q74) for article heroes and social cards, 600x338 WebP thumbnails (q72) for lists, lazy-loaded with width and height set, 7-day browser caching.

## Social media (Facebook and Instagram)
- Every card uses the story's engraving in the house look: white paper, the 254 Texas Insider nameplate, serif headline, burnt orange small-caps label, thin navy double rules, and the small art label. Made with `node social-cards.js` (formats: fb 1080x1350, ig 1080x1350 carousel cover, story 1080x1920).
- Facebook link posts show the engraved 1200x630 share image (assets/og/<id>.jpg) automatically.
- No flat orange or navy full-color backgrounds, no stock photos, no cartoons.
- Exception (Jake, Dec. 5-6, 2026, modeled on WILCO TX Insider): Facebook feed cards use the band layout, `node social-cards.js --format fbband` (1080x1200): a navy card, the picture inset at the top with a burnt-orange rule under it and the round 254 logo in its corner, a burnt-orange pill with the full section name (BUSINESS & ECONOMIC DEVELOPMENT, REAL ESTATE & HOUSING, GROWTH & DEVELOPMENT, GOVERNMENT & MONEY), a big bold white Inter headline, and the footer "Full story: link in the first comment" + 254 TEXAS INSIDER. The art label stays on the picture.

## One picture per story
- Every story gets its own picture. Pictures are never borrowed from other stories, and a photo already used for another story is replaced by the story's own AI drawing.
- Website art carries no logo; the logo appears only on social cards and share images.
- Money and growth stories with a key figure (assets/art-sources.js big + label) get it set into the engraving in serif type, top left (figure only on thumbnails).

## Display headlines
- Each story may carry hed (28 to 58 characters): a concise newspaper headline used on the homepage and story lists. The full title stays on the article page and in search results.

## Jake's place library (Dec. 5, 2026)
`art-library/` holds Jake's own pen-and-ink drawings of real 254 places, recolored to the house navy ink. `art-library/index.json` lists each file, the place and what stories it fits. Social cards use them first when a story is about that place or city: `node social-cards.js ... --art art-library/temple/<file>.jpg --label "<that item's label from index.json>"`. Drawings of plants that are announced or under construction (Sesajal, SeAH, Rowan) carry the label "Artist's concept by 254 Texas Insider, not the actual building" and must keep it. They are AI-generated (Jake made them with AI image tools from the real places) and always labeled as AI; never labeled as photos or as hand drawings. Not published to the website (the build publishes dist/ only). Add other cities as `art-library/<city>/`.

Generic scenes (Dec. 5, 2026): `art-library/generic/` holds no-brand scenes for ANY 254 city (blank-sign drive-thru row, strip retail center, gas station, apartments going up, finished apartments, medical office, warehouse, hotel row, construction crane). Use them for stories in Killeen, Waco, Belton and every other city too whenever no exact place drawing fits; they come before the story engraving and the text card. Never write a city name on the card that the drawing could be mistaken for (they are generic, so their label says they do not show the specific site).

WSJ-style look (Jake, Dec. 6, 2026): every library picture is converted with `node art-library/wsj.js` into a stipple-and-line drawing on clean white, with the sky and corners faded out, for a Wall Street Journal feel. The untouched originals stay in art-library/_originals/. Convert every new upload the same way before adding it to index.json.
