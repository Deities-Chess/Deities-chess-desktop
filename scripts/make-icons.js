// Makes the app icons from build/logo.svg (the game's logo):
//   build/icon.png (1024 px), build/icon.ico (Windows, 16-256 px), build/icon.icns (macOS)
// Needs Playwright with a Chromium browser to draw the SVG: npm install --no-save playwright && npx playwright install chromium
const fs = require("fs");
const path = require("path");
const png2icons = require("png2icons");

const dir = path.join(__dirname, "..", "build");
const svg = fs.readFileSync(path.join(dir, "logo.svg"), "utf8");

(async () => {
  const { chromium } = require("playwright");
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  // macOS icons sit on a rounded square with some margin, as Apple's own do
  const art = svg.replace("<svg ", '<svg width="100%" height="100%" ');
  const page = (tile) =>
    tile
      ? // macOS: the medallion on a crimson rounded square with a margin, as Apple's own icons are
        `<html><body style="margin:0;background:transparent"><div style="width:1024px;height:1024px;display:grid;place-items:center">
        <div style="width:824px;height:824px;border-radius:185px;display:grid;place-items:center;
          background:radial-gradient(circle at 50% 38%,#9a2b3b,#5a1220 62%,#2a070e);
          box-shadow:inset 0 0 0 6px rgba(240,200,110,.55),0 20px 40px rgba(0,0,0,.35)">
          <div style="width:700px;height:700px;filter:drop-shadow(0 10px 18px rgba(0,0,0,.45))">${art}</div></div></div></body></html>`
      : `<html><body style="margin:0;background:transparent"><div style="width:1024px;height:1024px">${art}</div></body></html>`;
  await p.setContent(page(false));
  const full = await p.screenshot({ omitBackground: true });
  await p.setContent(page(true));
  const mac = await p.screenshot({ omitBackground: true });
  await b.close();
  fs.writeFileSync(path.join(dir, "icon.png"), full);
  fs.writeFileSync(path.join(dir, "icon-mac.png"), mac);
  fs.writeFileSync(path.join(dir, "icon.ico"), png2icons.createICO(full, png2icons.BICUBIC2, 0, false, true));
  fs.writeFileSync(path.join(dir, "icon.icns"), png2icons.createICNS(mac, png2icons.BICUBIC2, 0));
  console.log("Icons written to build/");
})();
