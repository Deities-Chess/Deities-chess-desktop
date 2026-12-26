// The only thing the game's pages get from the desktop app: window.dcDesktop.
// The pages have no other access to the computer. On the website window.dcDesktop doesn't exist,
// so the game can check for it and behave exactly as before.
const { contextBridge, ipcRenderer } = require("electron");

const listeners = new Set();
ipcRenderer.on("dc:fullscreen", (e, on) => listeners.forEach((f) => f(!!on)));

contextBridge.exposeInMainWorld("dcDesktop", {
  isDesktop: true,
  platform: process.platform,
  info: () => ipcRenderer.invoke("dc:info"),
  fullScreen: {
    get: () => ipcRenderer.invoke("dc:fullscreen:get"),
    set: (on) => ipcRenderer.invoke("dc:fullscreen:set", on),
    toggle: () => ipcRenderer.invoke("dc:fullscreen:set"),
    onChange: (f) => {
      if (typeof f === "function") listeners.add(f);
      return () => listeners.delete(f);
    },
  },
  // For a store such as Steam; they do nothing until one is set up (src/main/platform)
  achievements: { unlock: (id) => ipcRenderer.invoke("dc:achievement", String(id)) },
  presence: { set: (text) => ipcRenderer.invoke("dc:presence", String(text)) },
});
