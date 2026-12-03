# Frostmark

A glass themed bookmarks sidebar extension for Chromium and Firefox-based browsers, with favorites, most visited, reading list, history, and instant search.

## Features

- **Sidebar-first design**: Built for browser side panels (`sidePanel` MV3 on Chromium, `sidebar_action` MV2 on Firefox).
- **Liquid Glass UI**: Light, Dark, and System themes with SVG displacement refraction, specular highlights, accent color presets + custom color picker, mesh/custom image backdrop, and adjustable backdrop blur (`0–24px`).
- **Bookmarks & Sections**:
  - **Favorites** (with move up/down reordering)
  - **Recently Added** (configurable count)
  - **Most Visited** (optional `topSites` permission, configurable count)
  - **Reading List** (Chromium, optional `readingList` permission)
  - **History** (optional `history` permission, configurable count)
  - **Folders** tree with sticky headers, folder item counts, and empty folder support
- **Quick Actions & Management**:
  - Instant search across bookmarks and folders
  - Grid & List views and multiple sort modes (Browser order, A–Z, Z–A, Old–New, New–Old)
  - Add, edit, and delete bookmarks; create, rename, and delete folders
  - Right-click context menu (**Add to bookmarks**) on pages and links
- **Sync, Backup & Localization**:
  - Syncs settings and favorites via `chrome.storage.sync` (custom backdrop image stored locally in `chrome.storage.local`)
  - Backup & Restore settings (JSON), plus Export/Import for Bookmarks (HTML) and Reading List (JSON)
  - Localized (`_locales/`) in English (`en`, `en_GB`, `en_US`), Hindi (`hi`), and Bengali (`bn`)

## Build & Load

Run the build script to generate minified, ready-to-load `dist/chrome`, `dist/firefox`, and `dist/opera` packages:

```powershell
.\build.ps1
```

- **Chromium (Chrome / Edge / Brave)**: Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select `dist/chrome`.
- **Opera**: Open `opera://extensions`, enable **Developer mode**, click **Load unpacked**, and select `dist/opera`.
- **Firefox**: Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on...**, and select `dist/firefox/manifest.json`.

## Keyboard Shortcut

- **Open / Toggle Sidebar**: `Alt+B` (customizable at `chrome://extensions/shortcuts` on Chromium or `about:addons` → **Manage Extension Shortcuts** on Firefox).

## Links

- **Repository**: [github.com/prem-k-r/Frostmark](https://github.com/prem-k-r/Frostmark)
- **Contact**: [github.com/prem-k-r](https://github.com/prem-k-r)
- **Donate**: [prem-k-r.github.io/donate](https://prem-k-r.github.io/donate)
- **Privacy Policy**: [prem-k-r.github.io/Frostmark/privacy](https://prem-k-r.github.io/Frostmark/privacy)
