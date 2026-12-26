// The game is served from app://deities/ rather than from files on disk. A fixed address keeps the
// saved settings and progress (localStorage) in one place across updates, and lets the pages, the
// Stockfish engine and the music load exactly as they do on the website.
const fs = require("fs");
const path = require("path");
const { protocol, session } = require("electron");
const { GAME, FONTS } = require("./paths");

const SCHEME = "app";
const HOST = "deities";
const ORIGIN = `${SCHEME}://${HOST}`;
const START = `${ORIGIN}/index.html`;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
};

// Must run before the app is ready
function registerScheme() {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: SCHEME,
      privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true },
    },
  ]);
}

// /_desktop/fonts/... comes from the app's own font folder, everything else from the game
function fileFor(url) {
  let p = decodeURIComponent(url.pathname);
  let base = GAME;
  if (p.startsWith("/_desktop/fonts/")) {
    base = FONTS;
    p = p.slice("/_desktop/fonts/".length);
  }
  if (p === "/" || p === "") p = "/index.html";
  const file = path.normalize(path.join(base, p));
  if (file !== base && !file.startsWith(base + path.sep)) return null; // nothing outside those folders
  return file;
}

async function serve(req) {
  const url = new URL(req.url);
  if (url.host !== HOST) return new Response("Not found", { status: 404 });
  const file = fileFor(url);
  let data;
  try {
    data = file && (await fs.promises.readFile(file));
  } catch (e) {
    data = null;
  }
  if (!data) return new Response("Not found", { status: 404 });
  const headers = {
    "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-cache",
  };
  // The music player asks for parts of the song
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (range && (range[1] || range[2])) {
    const size = data.length;
    let start = range[1] ? +range[1] : size - +range[2];
    let end = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1;
    if (start < 0) start = 0;
    if (start >= size || start > end)
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    return new Response(data.subarray(start, end + 1), {
      status: 206,
      headers: {
        ...headers,
        "Content-Range": `bytes ${start}-${end}/${size}`,
        "Content-Length": String(end - start + 1),
      },
    });
  }
  return new Response(data, { status: 200, headers: { ...headers, "Content-Length": String(data.length) } });
}

// Run once the app is ready
function install() {
  protocol.handle(SCHEME, serve);
  // The pages ask Google Fonts for their fonts. The app has its own copies, so it looks the same with or
  // without an internet connection.
  session.defaultSession.webRequest.onBeforeRequest(
    { urls: ["https://fonts.googleapis.com/css2*", "https://fonts.googleapis.com/css*"] },
    (details, done) => done({ redirectURL: `${ORIGIN}/_desktop/fonts/fonts.css` }),
  );
}

const isGameUrl = (u) => {
  try {
    const x = new URL(u);
    return x.protocol === SCHEME + ":" && x.host === HOST;
  } catch (e) {
    return false;
  }
};

module.exports = { registerScheme, install, isGameUrl, ORIGIN, START };
