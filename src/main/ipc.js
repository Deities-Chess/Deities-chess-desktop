// What the game's pages may ask of the app, through window.dcDesktop (src/preload/preload.js)
const { ipcMain, BrowserWindow, app } = require("electron");
const platform = require("./platform");
const { isGameUrl } = require("./protocol");

function install() {
  // Only the game's own pages may ask
  const from = (e) => isGameUrl(e.senderFrame && e.senderFrame.url);
  const win = (e) => BrowserWindow.fromWebContents(e.sender);

  ipcMain.handle("dc:info", (e) => ({
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
    store: platform.get().name,
  }));
  ipcMain.handle("dc:fullscreen:get", (e) => !!(win(e) && win(e).isFullScreen()));
  ipcMain.handle("dc:fullscreen:set", (e, on) => {
    if (!from(e) || !win(e)) return false;
    win(e).setFullScreen(on === undefined ? !win(e).isFullScreen() : !!on);
    return win(e).isFullScreen();
  });
  ipcMain.handle("dc:achievement", (e, id) => {
    if (!from(e) || typeof id !== "string" || id.length > 64) return false;
    return platform.get().unlockAchievement(id);
  });
  ipcMain.handle("dc:presence", (e, text) => {
    if (!from(e) || typeof text !== "string") return false;
    return platform.get().setRichPresence(text.slice(0, 120));
  });
}

module.exports = { install };
