# FrostMark

A Liquid Glass bookmarks sidebar extension for both **Chromium** (Chrome, Edge, Brave) and **Firefox**.

## Features
- **Sidebar-first design**: Built specifically for browser side panels (`sidePanel` on Chromium, `sidebar_action` on Firefox).
- **Exact Liquid Glass theme**: Light, Dark, and Dim glass themes with SVG displacement refraction, specular highlights, and customizable backdrops.
- **Bookmarks & Reading List**: Favorites (with drag/move reordering), Recently Added, full Folder tree with sticky headers, Reading List (Chromium), Grid & List views, and instant search.
- **Native Extension APIs**: Uses `chrome.i18n` for localization (`_locales/`) and `chrome.storage.local` for settings persistence & backup/restore.

## Build & Load

Run the build script to generate ready-to-load `dist/chrome` and `dist/firefox` folders:

```powershell
.\build.ps1
```

- **Chromium (Chrome / Edge / Brave)**: Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select `dist/chrome` (or the root folder directly).
- **Firefox**: Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on...**, and select `dist/firefox/manifest.json`.

## Keyboard Shortcut
- **Open / Toggle Sidebar**: `Alt+B` (customizable at `chrome://extensions/shortcuts` on Chromium or `about:addons` → **Manage Extension Shortcuts** on Firefox).
