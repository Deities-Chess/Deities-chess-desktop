// Where things are on disk
const path = require("path");
const { app } = require("electron");

const APP = app.getAppPath();
module.exports = {
  GAME: path.join(APP, "game"), // the website, copied in by scripts/sync-game.js
  FONTS: path.join(APP, "assets", "fonts"), // the game's fonts, so it looks the same offline
  ICON: path.join(APP, "build", "icon.png"),
  PRELOAD: path.join(APP, "src", "preload", "preload.js"),
};
