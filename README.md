<p align="center">
  <img src="https://raw.githubusercontent.com/prem-k-r/assets/refs/heads/main/images/Frostmark/icon.png" width="50" alt="Frostmark icon">
</p>

<h1 align="center">Frostmark</h1>

A glass-themed bookmarks sidebar extension for Chromium and Firefox-based browsers, featuring favorites, most visited, a reading list, history, and instant search.

**[Live UI Preview](https://prem-k-r.github.io/Frostmark/sidebar)** *(UI & theme preview only — bookmarks, Reading List, history, and extension storage require loading it as a browser extension).*

## Features

- **Sidebar-first Design**: Built for browser side panels.
- **Semi-liquid Glass UI**: Light, Dark, and System themes with custom image backgrounds.
- **Bookmarks & Sections**:
  - **Favorites** with manual and drag-and-drop reordering
  - **Recently Added** with configurable item count
  - **Most Visited** with optional `topSites` permission and configurable item count
  - **Reading List** on Chromium with optional `readingList` permission
  - **History** with optional `history` permission, configurable item count, and search within history
  - **Folders** with a navigable tree, bookmark item counts, and quick options (open in new tab, folder counts, expand/collapse all)
- **Quick Actions & Management**:
  - Instant search across bookmarks and folders
  - Grid and List views
  - Multiple sorting options: Browser Order, A–Z, Z–A, Old–New, and New–Old
  - Drag-and-drop reordering for Favorites (in any sort view) and for bookmarks/folders (in Browser Order view, within or across folders)
  - **Add current tab** quick action (with optional `tabs` permission)
  - Open items (bookmarks, Reading List, Most Visited, and History) in a new tab, new window, incognito/private window, or new tab group, and save them to bookmarks or Reading List
  - **Open all (`count`)** in tabs, new window, incognito/private window, or new tab group for folders and all sections (Favorites, Reading List, Recently Added, Most Visited, and History)
  - Add, edit, and delete bookmarks
  - Create, rename, move, dissolve (move items up one level), and delete folders
  - Right-click context menu actions to add pages and links to bookmarks
- **Sync, Backup & Localization**:
  - Syncs settings and favorites using `chrome.storage.sync`
  - Stores custom background image locally using `chrome.storage.local`
  - Backup and restore settings (JSON)
  - Export and import bookmarks (HTML) with root-folder merge and duplicate-skipping options
  - Export and import Reading List (JSON)
  - Localized interface supporting English (`en`, `en_GB`, `en_US`), Hindi (`hi`),  Bengali (`bn`), and more.

## Build & Load

Run the build script to generate minified, ready-to-load packages for Chrome, Firefox, and Opera:

```powershell
.\build.ps1
```

### Browser Installation

- **Chromium (Chrome / Edge / Brave)**:
  1. Open `chrome://extensions`.
  2. Enable **Developer mode**.
  3. Click **Load unpacked**.
  4. Select `dist/chrome` (or select the repository root folder directly for unminified development).

- **Opera**:
  1. Open `opera://extensions`.
  2. Enable **Developer mode**.
  3. Click **Load unpacked**.
  4. Select `dist/opera`.

- **Firefox**:
  1. Open `about:debugging#/runtime/this-firefox`.
  2. Click **Load Temporary Add-on...**.
  3. Select `dist/firefox/manifest.json`.

## Keyboard Shortcuts

- **Open / Toggle Sidebar**: `Alt+B`
  - Customizable through `chrome://extensions/shortcuts` on Chromium.
  - Customizable through `about:addons` → **Manage Extension Shortcuts** on Firefox.
- **Focus Search**: `/` or `Ctrl+K` / `⌘+K` *(customizable in Settings; `Escape` clears search)*
- **Toggle Settings**: `Ctrl+,` / `⌘+,` *(customizable in Settings)*
- **List Navigation**: `↑` / `↓` / `Home` / `End` to move between items, `←` / `→` to collapse/expand folders, and `Ctrl/Cmd+Click` to open in a new tab.

## Privacy Policy

Frostmark is designed with privacy in mind.

- All bookmark, history, and Reading List operations are handled locally in your browser.
- No personal data, browsing history, or bookmarks are collected, tracked, or transmitted to developer-owned servers.
- No telemetry, analytics, or advertising trackers.
- Custom background images are stored locally on your device.
- Optional permissions are requested only when their respective features are enabled.
- No account registration is required.

For complete details about data handling, permissions, and network requests, see the [Privacy Policy](https://prem-k-r.github.io/Frostmark/privacy).

## License

Copyright (C) 2026 Prem Kumar

This project is licensed under the **GNU General Public License v3.0 (GPL-3.0)**.

You may distribute original or modified versions of this software under the terms of the GPL-3.0. Any distributed version (including packaged or modified builds) must retain the original copyright and license notices (crediting this project and its author), be licensed under the GPL-3.0, and make its corresponding source code available.

See the [LICENSE](https://github.com/prem-k-r/Frostmark/blob/main/LICENSE) file for details.
