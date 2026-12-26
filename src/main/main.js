// Deities Chess desktop app: starts the app and opens the game window
const { app, BrowserWindow } = require("electron");
const fs = require("fs");
const protocol = require("./protocol");
const menu = require("./menu");
const ipc = require("./ipc");
const platform = require("./platform");
const { createWindow } = require("./window");
const { GAME } = require("./paths");

app.setName("Deities Chess");
// For tests: keep this run's saved data in its own folder
if (process.env.DC_USER_DATA) app.setPath("userData", process.env.DC_USER_DATA);
if (process.platform === "win32") app.setAppUserModelId("io.github.deitieschess.desktop");
// The music starts with the game, without waiting for a first click
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
protocol.registerScheme();

// One window: opening the app again brings the open one to the front
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    const w = BrowserWindow.getAllWindows()[0];
    if (w) {
      if (w.isMinimized()) w.restore();
      w.focus();
    }
  });

  app.whenReady().then(() => {
    if (!fs.existsSync(require("path").join(GAME, "index.html"))) {
      require("electron").dialog.showErrorBox(
        "Deities Chess",
        "The game files are missing. Run npm run sync-game before starting the app.",
      );
      app.quit();
      return;
    }
    platform.init();
    protocol.install();
    ipc.install();
    menu.build();
    createWindow();
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
  app.on("before-quit", () => platform.get().shutdown());
}
