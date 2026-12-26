// The menus: the usual ones on each system, full screen, zoom, and links to the website and licence
const { app, Menu, shell, dialog, BrowserWindow } = require("electron");
const { START } = require("./protocol");

const SITE = "https://deities-chess.github.io/Deities-chess/";
const REPO = "https://github.com/Deities-Chess/Deities-chess";
const mac = process.platform === "darwin";
const win = () => BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0];

function about() {
  const w = win();
  const msg = {
    type: "info",
    title: "About Deities Chess",
    message: `Deities Chess ${app.getVersion()}`,
    detail:
      "Chess with the powers of the gods.\n\nMade by Nathan Borkovec and Marvin Schunke.\n\n" +
      "Free software under the GNU General Public License, version 3.\n" +
      "The computer opponent uses Stockfish.js (GPL v3). Fonts under the SIL Open Font License.",
    buttons: ["OK", "Website"],
    defaultId: 0,
  };
  (w ? dialog.showMessageBox(w, msg) : dialog.showMessageBox(msg)).then((r) => {
    if (r.response === 1) shell.openExternal(SITE);
  });
}

function build() {
  const t = [];
  if (mac)
    t.push({
      label: app.name,
      submenu: [
        { role: "about" },
        { type: "separator" },
        { role: "services" },
        { type: "separator" },
        { role: "hide" },
        { role: "hideOthers" },
        { role: "unhide" },
        { type: "separator" },
        { role: "quit" },
      ],
    });
  t.push({
    label: "Game",
    submenu: [
      { label: "Main Menu", accelerator: "CmdOrCtrl+M", click: () => win() && win().loadURL(START) },
      { type: "separator" },
      mac ? { role: "close" } : { role: "quit", label: "Exit" },
    ],
  });
  t.push({ role: "editMenu" });
  t.push({
    label: "View",
    submenu: [
      { role: "togglefullscreen", accelerator: mac ? "Ctrl+Cmd+F" : "F11" },
      { type: "separator" },
      { role: "resetZoom" },
      { role: "zoomIn" },
      { role: "zoomOut" },
      { type: "separator" },
      { role: "reload" },
      ...(app.isPackaged ? [] : [{ role: "toggleDevTools" }]),
    ],
  });
  t.push({ role: "windowMenu" });
  t.push({
    role: "help",
    submenu: [
      {
        label: "How to Play",
        click: () => win() && win().loadURL(START.replace("index.html", "how-to-play.html")),
      },
      { label: "Deities Chess Website", click: () => shell.openExternal(SITE) },
      { label: "Source Code", click: () => shell.openExternal(REPO) },
      ...(mac ? [] : [{ type: "separator" }, { label: "About Deities Chess", click: about }]),
    ],
  });
  Menu.setApplicationMenu(Menu.buildFromTemplate(t));
  app.setAboutPanelOptions({
    applicationName: "Deities Chess",
    applicationVersion: app.getVersion(),
    copyright: "Made by Nathan Borkovec and Marvin Schunke · GPL-3.0",
    credits: "The computer opponent uses Stockfish.js (GPL v3).",
    website: SITE,
  });
}

module.exports = { build, about };
