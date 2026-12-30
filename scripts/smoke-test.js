// Starts the desktop app and checks the essentials: the pages load, Stockfish answers, the fonts and
// music come from the app, settings survive a restart, and full screen works.
//   npm test            (needs a screen; on Linux run it under xvfb-run)
//   DC_APP_EXE=<path to a built app's executable> npm test   checks a packaged app instead
const { _electron: electron } = require("playwright");
const fs = require("fs");
const os = require("os");
const path = require("path");

const root = path.join(__dirname, "..");
const data = fs.mkdtempSync(path.join(os.tmpdir(), "dc-test-"));
const exe = process.env.DC_APP_EXE;
const noSandbox =
  process.platform === "linux" && (process.env.CI || (process.getuid && process.getuid() === 0));
const args = [...(exe ? [] : [root]), ...(noSandbox ? ["--no-sandbox"] : [])];
let failed = 0;
const check = (name, ok, extra = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${extra ? "  " + extra : ""}`);
  if (!ok) failed++;
};

async function start() {
  const app = await electron.launch({
    args,
    executablePath: exe || undefined,
    env: { ...process.env, DC_USER_DATA: data },
  });
  const win = await app.firstWindow();
  const errors = [];
  win.on("pageerror", (e) => errors.push(e.message));
  await win.waitForLoadState("load");
  await win.waitForTimeout(1500);
  return { app, win, errors };
}

(async () => {
  let { app, win, errors } = await start();
  check("menu page", (await win.evaluate(() => document.body.dataset.page)) === "menu", win.url());
  check("desktop bridge", await win.evaluate(() => !!(window.dcDesktop && window.dcDesktop.isDesktop)));
  check(
    "no Node access for the page",
    await win.evaluate(() => typeof require === "undefined" && typeof process === "undefined"),
  );
  const fonts = await win.evaluate(async () => {
    await document.fonts.load('700 20px "Cinzel Decorative"');
    await document.fonts.load('16px "Inter"');
    const link = [...document.querySelectorAll("link")].find((l) => /fonts\.googleapis/.test(l.href));
    const css = [...link.sheet.cssRules].map((r) => r.cssText).join("");
    const own = css.includes("Cinzel-800-latin.woff2") && !css.includes("gstatic");
    return (
      own && document.fonts.check('700 20px "Cinzel Decorative"') && document.fonts.check('16px "Inter"')
    );
  });
  check("fonts from the app", fonts);

  const sf = await win.evaluate(
    () =>
      new Promise((res) => {
        sfStart();
        const w = sfw;
        w.onmessage = (e) => /bestmove/.test(e.data) && res(e.data);
        w.postMessage("uci");
        w.postMessage("position startpos");
        w.postMessage("go depth 10");
        setTimeout(() => res("timeout " + sfFail), 20000);
      }),
  );
  check("Stockfish answers", /^bestmove [a-h][1-8]/.test(sf), sf);

  await win.waitForTimeout(1500);
  const mus = await win.evaluate(
    () => {
      const el = MUS.now && MUS.tr[MUS.now].el; // the piece that belongs to this page
      return el && { piece: MUS.now, paused: el.paused, t: el.currentTime, dur: el.duration };
    },
  );
  check("music plays", !!mus && !mus.paused && mus.t > 0, JSON.stringify(mus));

  // A game against the computer, from the Reficul page
  await win.evaluate(() => go("ai"));
  await win.waitForLoadState("load");
  await win.waitForTimeout(1000);
  await win.click("#udgo");
  await win.waitForTimeout(2500);
  check("game against the computer", (await win.evaluate(() => document.body.dataset.page)) === "play");
  await win.evaluate(() => localStorage.setItem("dc-test", "kept"));

  const fs1 = await win.evaluate(() => dcDesktop.fullScreen.set(true));
  await win.waitForTimeout(800);
  const fsNow = await win.evaluate(() => dcDesktop.fullScreen.get());
  await win.evaluate(() => dcDesktop.fullScreen.set(false));
  await win.waitForTimeout(800);
  check("full screen", fsNow === true, String(fs1));

  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setBounds({ x: 40, y: 30, width: 1100, height: 760 }),
  );
  await win.waitForTimeout(800);
  check("no page errors", errors.length === 0, errors.join(" | "));
  await app.close();

  ({ app, win, errors } = await start());
  check(
    "settings kept after a restart",
    (await win.evaluate(() => localStorage.getItem("dc-test"))) === "kept",
  );
  const b = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBounds());
  check("window size kept", b.width === 1100 && b.height === 760, JSON.stringify(b));
  await app.close();
  fs.rmSync(data, { recursive: true, force: true });
  console.log(failed ? `${failed} failed` : "all passed");
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
