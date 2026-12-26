// Copies the Deities Chess website into game/, which is what the desktop app shows.
// The website itself is never changed: it lives in its own repository (Deities-Chess/Deities-chess).
//
//   node scripts/sync-game.js [path to the website]   (default: $DC_GAME_DIR, else ../Deities-chess)
//   --strict   stop if the website's version differs from this app's version in package.json
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const args = process.argv.slice(2);
const strict = args.includes("--strict");
const src = path.resolve(
  args.find((a) => !a.startsWith("--")) || process.env.DC_GAME_DIR || path.join(root, "..", "Deities-chess"),
);
const out = path.join(root, "game");

// What the game needs at run time. README.md, supabase/ and the git files stay behind.
const KEEP = ["css", "js", "assets", "LICENSE"];

if (!fs.existsSync(path.join(src, "index.html")) || !fs.existsSync(path.join(src, "js", "figures.js"))) {
  console.error(`No Deities Chess website found in ${src}.`);
  console.error("Pass its folder: node scripts/sync-game.js <folder>, or set DC_GAME_DIR.");
  process.exit(1);
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(src)) {
  if (f.endsWith(".html") || KEEP.includes(f))
    fs.cpSync(path.join(src, f), path.join(out, f), { recursive: true });
}

const ver = (fs.readFileSync(path.join(src, "js", "figures.js"), "utf8").match(/const VER = "([^"]+)"/) ||
  [])[1];
const app = require(path.join(root, "package.json")).version;
fs.writeFileSync(path.join(out, "game-version.json"), JSON.stringify({ version: ver || "unknown" }) + "\n");
console.log(`Copied Deities Chess ${ver} from ${src} into game/`);
if (ver !== app) {
  const msg = `The website is version ${ver} but package.json says ${app}. Online games need the same version on both sides.`;
  if (strict) {
    console.error(msg);
    process.exit(1);
  }
  console.warn("Warning: " + msg);
}
