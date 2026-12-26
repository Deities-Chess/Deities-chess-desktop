// Store and platform services. Today the game runs on its own; a store (Steam) can be plugged in here
// later without changing the game. The game reaches these through window.dcDesktop (see src/preload).
//
// To add Steam later:
//   1. install a Steamworks binding (for example steamworks.js) and fill in steam.js
//   2. set DC_STORE=steam in the Steam build, or create steam_appid.txt next to the app
//   3. in the game, report achievements with  window.dcDesktop?.achievements.unlock(id)
const none = require("./none");

let active = none;

function init() {
  const want = process.env.DC_STORE || "";
  if (want === "steam") {
    try {
      const steam = require("./steam");
      if (steam.init()) active = steam;
    } catch (e) {
      console.error("Steam could not start:", e);
    }
  }
  return active;
}

module.exports = { init, get: () => active };
