// Converts a library picture into the WSJ-style house look (stipple on clean white, sky and corners faded out).
// Usage: node art-library/wsj.js '[["art-library/_originals/<city>/<file>.jpg","art-library/<city>/<file>.jpg","stipple"]]'
// Keep every original in art-library/_originals/; the converted copy is what the site and social cards use.
// WSJ-style hedcut: simplify the picture, fade the sky and edges to white, then stipple + light line work.
const path=require("path"),R=path.join(__dirname,"..");const sharp=require(path.join(R,"node_modules/sharp"));const {engrave}=require(path.join(R,"engraver.js"));
async function hed(src,out,{W=1200,H=675,style="stipple",scale=1}={}){
  // 1) flatten detail: median + slight blur, then lift highlights so busy skies/clouds go white
  const base=await sharp(src).resize(W,H,{fit:"cover",position:"centre"}).grayscale().median(3).linear(1.35,-20).gamma(1.6).toBuffer();
  // 2) vignette to white: radial mask keeps the subject, fades corners (no framing trees, no sky texture)
  const mask=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><radialGradient id="g" cx="50%" cy="58%" r="62%"><stop offset="0.62" stop-color="#fff" stop-opacity="0"/><stop offset="0.95" stop-color="#fff" stop-opacity="1"/></radialGradient><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="0.32" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#s)"/></svg>`);
  const soft=await sharp(base).composite([{input:mask}]).png().toBuffer();
  const svg=await engrave(soft,{W,H,style,gamma:1.35,colorAccent:false,scale,normalize:false,frame:"soft"});
  await sharp(Buffer.from(svg),{unlimited:true}).flatten({background:"#fff"}).jpeg({quality:88}).toFile(out);
}
(async()=>{for(const [s,o,st] of JSON.parse(process.argv[2])) await hed(s,o,{style:st});})();
