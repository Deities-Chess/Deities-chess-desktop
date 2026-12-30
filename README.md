# Deities Chess for Windows and macOS

The desktop app of [Deities Chess](https://deities-chess.github.io/Deities-chess/), chess with the powers of the gods.
Made by Nathan Borkovec and Marvin Schunke.

It packages the website from [Deities-Chess/Deities-chess](https://github.com/Deities-Chess/Deities-chess) with
[Electron](https://www.electronjs.org/). The game itself isn't changed: the website is copied in when the app is built,
so the app is always the same version as the website, and online games work between the two.

## Download

Get the newest version from [Releases](../../releases):

| System | File |
| --- | --- |
| Windows 10/11 (most PCs) | `Deities-Chess-…-Windows-x64-Setup.exe` |
| Windows on ARM (Snapdragon laptops, Surface Pro X …) | `Deities-Chess-…-Windows-arm64-Setup.exe` |
| macOS 12 or newer, Apple Silicon and Intel | `Deities-Chess-…-macOS-universal.dmg` |

The `Portable.exe` files run without installing.

**If your computer warns about the app:** the app isn't signed with a paid certificate yet, so:

- **Windows** may say "Windows protected your PC": click **More info**, then **Run anyway**.
- **macOS** may say the app can't be checked for malicious software. Open **System Settings → Privacy & Security**,
  scroll down and click **Open Anyway** next to Deities Chess. Then open it again.

## What the app does

- Everything the website does: games on one screen, against Reficul (Stockfish) and the Jester, the campaign, online
  games with friends, accounts and the leaderboard, puzzles, the tutorial, game review and themes.
- **Offline:** everything except online games, accounts and the leaderboard. The fonts and the music come with the
  app, so it looks and sounds the same without an internet connection.
- **Full screen:** F11 on Windows, Ctrl+Cmd+F on macOS, or View → Toggle Full Screen. Esc leaves full screen.
- The window remembers its size and place. Settings, progress, puzzles and past games are kept between runs, in
  `%APPDATA%\Deities Chess` (Windows) or `~/Library/Application Support/Deities Chess` (macOS). They are kept
  when the app is updated or uninstalled.

## Building it yourself

You need [Node.js](https://nodejs.org/) 22 and a copy of the website next to this folder:

```sh
git clone https://github.com/Deities-Chess/Deities-chess
git clone https://github.com/Deities-Chess/Deities-chess-desktop
cd Deities-chess-desktop
npm install
npm start            # copies ../Deities-chess into game/ and starts the app
```

To package it: `npm run dist:win` (on Windows: x64 and arm64), `npm run dist:mac` (on a Mac: one universal `.dmg`).
The files appear in `dist/`. `npm test` starts the app and checks that the pages, Stockfish, the fonts, the music,
full screen and saved settings work (on Linux, run it as `xvfb-run -a npm test`).

### Releasing a new version

1. Update the website and publish it as usual.
2. Set the same version in `package.json` here (the website's version is `VER` in `js/figures.js`). The build stops
   if they differ, because online games need the same version on both sides.
3. Commit and push. Then on GitHub open **Releases → Draft a new release**, type the tag (for example `v1.6.1`),
   choose **Create new tag on publish**, give it a title and click **Publish release**.

GitHub then builds the Windows and macOS apps on its own machines and attaches them to that release, in about
15 minutes (see `.github/workflows/build.yml`). You can also run the workflow by hand under **Actions → Build desktop apps → Run
workflow**: the files are then attached to the run as a download.

### Signing (optional)

Add these as repository secrets (Settings → Secrets and variables → Actions) and the workflow signs the apps, so
Windows and macOS stop warning:

- **macOS** (Apple Developer Program): `MAC_CSC_LINK` (the Developer ID Application certificate as a base64 `.p12`),
  `MAC_CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`. The app is then notarised too.
- **Windows** (a code-signing certificate): `WIN_CSC_LINK` (base64 `.pfx`), `WIN_CSC_KEY_PASSWORD`.

Without them the apps are built unsigned (macOS: ad-hoc signed).

## How it's organised

```
src/main/main.js         starts the app
src/main/protocol.js     serves the game from app://deities/ (and the fonts in place of Google Fonts)
src/main/window.js       the window: size and place remembered, full screen, links open in the browser
src/main/menu.js         menus and the About box
src/main/settings.js     desktop-only settings (desktop-settings.json in the app's data folder)
src/main/ipc.js          what the game may ask of the app
src/main/platform/       store services: none.js today, steam.js for later
src/preload/preload.js   window.dcDesktop, the only thing the game's pages get from the app
scripts/sync-game.js     copies the website into game/
scripts/make-icons.js    makes the icons in build/ from build/logo.svg
scripts/smoke-test.js    npm test
assets/fonts/            the game's fonts (SIL Open Font License)
build/                   icons, the macOS disk image background, entitlements
```

The pages run with no access to the computer (context isolation, sandbox, no Node.js). The game can check for
`window.dcDesktop` to know it runs in the app; on the website it doesn't exist.

### Steam, later

`src/main/platform/` is where a store plugs in. To add Steam: fill in `steam.js` with a Steamworks binding (for
example steamworks.js), start the Steam build with `DC_STORE=steam`, and let the game report achievements with
`window.dcDesktop?.achievements.unlock(id)`. That call does nothing on the website or without Steam.

## Licence

GPL-3.0, like the game (see `LICENSE`). The computer opponent uses Stockfish.js (GPL v3). The fonts are under the
SIL Open Font License (`assets/fonts/OFL.txt`).
