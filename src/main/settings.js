// Desktop settings that the game itself doesn't know about: the window's size and place, full screen.
// They are kept in desktop-settings.json in the app's data folder:
//   Windows: %APPDATA%\Deities Chess     macOS: ~/Library/Application Support/Deities Chess
// The game's own settings and progress are kept by the game in localStorage, in the same folder.
const fs = require("fs");
const path = require("path");
const { app } = require("electron");

const FILE = () => path.join(app.getPath("userData"), "desktop-settings.json");
const DEFAULTS = { window: { width: 1280, height: 860, maximized: false, fullScreen: false } };
let data = null;

function load() {
  if (data) return data;
  try {
    const raw = JSON.parse(fs.readFileSync(FILE(), "utf8"));
    data = { ...DEFAULTS, ...raw, window: { ...DEFAULTS.window, ...(raw.window || {}) } };
  } catch (e) {
    data = JSON.parse(JSON.stringify(DEFAULTS));
  }
  return data;
}

let timer = null;
function save() {
  clearTimeout(timer);
  timer = null;
  try {
    fs.mkdirSync(path.dirname(FILE()), { recursive: true });
    fs.writeFileSync(FILE() + ".tmp", JSON.stringify(load(), null, 2));
    fs.renameSync(FILE() + ".tmp", FILE());
  } catch (e) {
    console.error("Could not save the desktop settings:", e);
  }
}

module.exports = {
  get: (k) => load()[k],
  set(k, v) {
    load()[k] = v;
    clearTimeout(timer);
    timer = setTimeout(save, 400);
  },
  flush: save,
};
