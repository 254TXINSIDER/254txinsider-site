// Keeps engraved artwork between Netlify builds so only new or changed stories are engraved.
// Without this, every build would re-engrave every article (minutes per build as the archive grows).
module.exports = {
  async onPreBuild({ utils }) {
    const ok = await utils.cache.restore(".art-cache");
    console.log(ok ? "art-cache: restored engraved artwork from the last build" : "art-cache: no previous artwork cache (first build engraves everything)");
  },
  async onPostBuild({ utils }) {
    const ok = await utils.cache.save(".art-cache");
    console.log(ok ? "art-cache: saved engraved artwork for the next build" : "art-cache: nothing to save");
  }
};
