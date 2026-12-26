// The game window: size and place are remembered, full screen with F11 (Windows) or Ctrl+Cmd+F (macOS)
const { BrowserWindow, screen, shell } = require("electron");
const settings = require("./settings");
const { ICON, PRELOAD } = require("./paths");
const { START, isGameUrl } = require("./protocol");

const MIN_W = 900;
const MIN_H = 640;

// Keep a saved window on a screen that still exists
function onScreen(b) {
  if (b.x == null || b.y == null) return false;
  return screen.getAllDisplays().some(({ workArea: a }) => {
    const w = Math.min(b.x + b.width, a.x + a.width) - Math.max(b.x, a.x);
    const h = Math.min(b.y + b.height, a.y + a.height) - Math.max(b.y, a.y);
    return w >= 200 && h >= 120;
  });
}

function createWindow() {
  const st = settings.get("window");
  const opts = {
    width: Math.max(MIN_W, st.width),
    height: Math.max(MIN_H, st.height),
    minWidth: MIN_W,
    minHeight: MIN_H,
    title: "Deities Chess",
    backgroundColor: "#2c0810",
    show: false,
    icon: process.platform === "linux" ? ICON : undefined,
    autoHideMenuBar: true, // Windows: Alt shows the menu bar
    fullscreenable: true,
    webPreferences: {
      preload: PRELOAD,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: false, // the computer opponent keeps thinking in the background
    },
  };
  if (onScreen(st)) Object.assign(opts, { x: st.x, y: st.y });
  const win = new BrowserWindow(opts);
  if (st.maximized) win.maximize();
  if (st.fullScreen) win.setFullScreen(true);
  win.once("ready-to-show", () => win.show());

  const remember = () => {
    if (win.isDestroyed()) return;
    const full = win.isFullScreen();
    const max = win.isMaximized();
    const b = full || max ? st : win.getBounds();
    settings.set("window", {
      x: b.x,
      y: b.y,
      width: b.width,
      height: b.height,
      maximized: max,
      fullScreen: full,
    });
  };
  ["resize", "move", "maximize", "unmaximize", "enter-full-screen", "leave-full-screen"].forEach((e) =>
    win.on(e, remember),
  );
  win.on("close", () => {
    remember();
    settings.flush();
  });

  const sendFull = () => !win.isDestroyed() && win.webContents.send("dc:fullscreen", win.isFullScreen());
  win.on("enter-full-screen", sendFull);
  win.on("leave-full-screen", sendFull);

  // Esc leaves full screen, as in a browser. The key still reaches the game (it closes dialogs).
  win.webContents.on("before-input-event", (e, input) => {
    if (input.type !== "keyDown") return;
    if (input.key === "Escape" && win.isFullScreen()) win.setFullScreen(false);
    if (input.key === "F11" && process.platform !== "darwin") {
      e.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });

  // Links that leave the game (the licence, Stockfish, ...) open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isGameUrl(url)) return { action: "allow" };
    if (/^(https?|mailto):/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (isGameUrl(url)) return;
    e.preventDefault();
    if (/^(https?|mailto):/i.test(url)) shell.openExternal(url);
  });
  // The pages never get any other permission than these
  win.webContents.session.setPermissionRequestHandler((wc, perm, ok) =>
    ok(["fullscreen", "clipboard-sanitized-write"].includes(perm)),
  );

  win.loadURL(START);
  return win;
}

module.exports = { createWindow };
