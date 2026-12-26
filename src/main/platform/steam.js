// Steam, for later. Same shape as none.js. Fill this in with a Steamworks binding, for example:
//
//   const steamworks = require("steamworks.js");
//   let client = null;
//   init() { client = steamworks.init(APP_ID); return true; }
//   unlockAchievement(id) { return client.achievement.activate(STEAM_IDS[id] || id); }
//
// The game's achievement keys are in the website's js/achievements.js; map them to Steam's API names here.
module.exports = {
  name: "steam",
  init: () => false, // not set up yet, so the app stays on none.js
  user: () => null,
  unlockAchievement: async () => false,
  setRichPresence: async () => false,
  shutdown: () => {},
};
