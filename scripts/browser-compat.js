/* Frostmark — Cross-browser API, Storage & i18n Layer */

const extApi = typeof browser !== "undefined" ? browser : chrome;
const isFirefox = navigator.userAgent.toLowerCase().includes("firefox");
const isOpera = navigator.userAgent.includes("OPR/");
const isChromiumBased = !isFirefox && typeof chrome !== "undefined";

const I18N_FALLBACKS = {
  addBookmarkHeading: "Add Bookmark",
  addCurrentTab: "Add current tab",
  addNewBookmark: "Add new bookmark",
  addNewFolder: "Add new folder",
  addToFavorite: "Add to favorites",
  backupError: "Could not create backup.",
  backupText: "Backup",
  bookmarksUnavailable: "Bookmarks API is unavailable.",
  clearAllReadConfirm: "Remove $1 read item(s) from your reading list?",
  collapseAllFolders: "Collapse all folders",
  createFolderError: "Could not create folder.",
  deleteBookmark: 'Delete "$1"?',
  deleteBookmarkFolder: 'Delete folder "$1" and its $2 bookmark(s)?',
  dissolveFolderConfirm: 'Move $2 item(s) up and delete folder "$1"?',
  dissolveFolderLabel: "Dissolve folder",
  editBookmarkHeading: "Edit Bookmark",
  editBookmarkNameLabel: "Bookmark Name",
  editFolderHeading: "Edit Folder",
  emptyBookmarks: "No bookmarks found.",
  emptySearchResults: "No results found.",
  expandAllFolders: "Expand all folders",
  expandCollapseAria: "Expand or collapse",
  exportBookmarksError: "Could not export bookmarks.",
  exportReadingListError: "Could not export reading list.",
  favoriteBookmarks: "Favorites",
  folderNameLabel: "Folder Name",
  foldersSection: "Folders",
  historySection: "History",
  historyUnsupported: "History permission was denied or is unsupported in this browser.",
  importBookmarksInvalid: "No valid bookmarks found in this HTML file.",
  importBookmarksSuccess: "Imported $1 bookmark(s) and $2 folder(s).",
  importBookmarksSuccessWithSkipped: "Imported $1 bookmark(s) and $2 folder(s) ($3 duplicate(s) skipped).",
  importReadingListInvalid: "Invalid reading list file.",
  importReadingListSuccess: "Imported $1 reading list item(s).",
  importReadingListSuccessWithSkipped: "Imported $1 reading list item(s) ($2 skipped).",
  invalidBookmarkUrl: "Please enter a valid URL.",
  markAsRead: "Mark as read",
  markAsUnread: "Mark as unread",
  mostVisitedSection: "Most Visited",
  mostVisitedUnsupported: "Most Visited permission was denied or is unsupported in this browser.",
  newFolderIn: "New folder in",
  noText: "No",
  okText: "OK",
  openAllConfirm: "Open $1 bookmarks?",
  openAllCount: "Open all ($1)",
  openAllIncognitoCount: "Open all ($1) in incognito",
  openAllTabGroupCount: "Open all ($1) in new tab group",
  openAllWindowCount: "Open all ($1) in new window",
  openInIncognito: "Open in incognito",
  openInCurrentTabMenu: "Open in current tab",
  openInNewTabGroup: "Open in new tab group",
  openInNewTabMenu: "Open in new tab",
  openInNewWindow: "Open in new window",
  readingListRead: "Read",
  readingListSection: "Reading List",
  readingListUnread: "Unread",
  readingListUnsupported: "Reading List is not supported or permission was denied in this browser.",
  recentlyAddedBookmarks: "Recently Added",
  removeFromFavorite: "Remove from favorites",
  renameFolderHeading: "Edit Folder",
  renameFolderLabel: "Edit (Rename / Move) folder",
  resetConfirm: "Reset all Frostmark settings to defaults?",
  restoreInvalid: "Invalid backup file.",
  restoreSuccess: "Settings restored successfully.",
  restoreText: "Restore",
  saveBookmarkError: "Could not save bookmark.",
  saveFolderError: "Could not save folder.",
  sectionOptionsAria: "Section options",
  shortcutPressKeys: "Press keys...",
  untitledFolder: "Untitled folder",
  wallpaperLoadError: "Could not load or save this image. Please try another file.",
  wallpaperTooLarge: "Image is too large ($1 MB). Please choose a smaller file (max 6 MB).",
  yesText: "Yes",
};

/**
 * Translate a message key using chrome.i18n / browser.i18n.
 */
function t(key, substitutions) {
  try {
    const msg = extApi.i18n?.getMessage(key, substitutions);
    if (msg) return msg;
  } catch {
    // Fallback if i18n is unavailable
  }
  const fallback = I18N_FALLBACKS[key];
  if (!fallback) return key;
  const subs = Array.isArray(substitutions)
    ? substitutions
    : substitutions != null
      ? [substitutions]
      : [];
  return fallback.replace(/\$(\d+)/g, (_, idx) => subs[Number(idx) - 1] ?? "");
}

/**
 * Apply chrome.i18n translations to DOM elements with data-i18n* attributes.
 */
function applyTranslations(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    const msg = t(el.dataset.i18n);
    if (msg && msg !== el.dataset.i18n) {
      el.textContent = msg;
    }
  });
  root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const msg = t(el.dataset.i18nPlaceholder);
    if (msg) el.placeholder = msg;
  });
  root.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const msg = t(el.dataset.i18nAria);
    if (msg) el.setAttribute("aria-label", msg);
  });
  root.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const msg = t(el.dataset.i18nTitle);
    if (msg) el.title = msg;
  });
}

const LOCAL_ONLY_KEYS = new Set(["glassCustomBackdrop"]);

function areaCallInternal(area, method, throwOnGetError, ...args) {
  const store = extApi?.storage?.[area] || extApi?.storage?.local;
  if (!store?.[method]) {
    if (method === "get" && throwOnGetError) {
      return Promise.reject(new Error("Storage API unavailable"));
    }
    return Promise.resolve(method === "get" ? {} : undefined);
  }
  return new Promise((resolve, reject) => {
    try {
      const maybePromise = store[method](...args, (result) => {
        if (extApi.runtime?.lastError) {
          if (method === "get" && !throwOnGetError) resolve({});
          else reject(extApi.runtime.lastError);
        } else {
          resolve(result ?? (method === "get" ? {} : undefined));
        }
      });
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(resolve).catch((err) => {
          if (method === "get" && !throwOnGetError) resolve({});
          else reject(err);
        });
      }
    } catch (err) {
      if (method === "get" && !throwOnGetError) resolve({});
      else reject(err);
    }
  });
}

function areaCall(area, method, ...args) {
  return areaCallInternal(area, method, false, ...args);
}

/**
 * Reads keys from chrome.storage.sync (or chrome.storage.local for large wallpaper data).
 */
async function storageGet(keys, { throwOnError = false } = {}) {
  if (keys == null) {
    const [syncData, localData] = await Promise.all([
      areaCallInternal("sync", "get", throwOnError, null),
      areaCallInternal("local", "get", throwOnError, null),
    ]);
    return { ...syncData, ...localData };
  }

  const keyList = Array.isArray(keys) ? keys : [keys];
  const localKeys = keyList.filter((k) => LOCAL_ONLY_KEYS.has(k));
  const syncKeys = keyList.filter((k) => !LOCAL_ONLY_KEYS.has(k));

  const [syncData, localData] = await Promise.all([
    syncKeys.length ? areaCallInternal("sync", "get", throwOnError, syncKeys) : Promise.resolve({}),
    localKeys.length ? areaCallInternal("local", "get", throwOnError, localKeys) : Promise.resolve({}),
  ]);
  return { ...syncData, ...localData };
}

/**
 * Writes items to chrome.storage.sync (or chrome.storage.local for large wallpaper data).
 */
async function storageSet(items) {
  const syncItems = {};
  const localItems = {};
  for (const [k, v] of Object.entries(items || {})) {
    if (LOCAL_ONLY_KEYS.has(k)) localItems[k] = v;
    else syncItems[k] = v;
  }

  const ops = [];
  if (Object.keys(syncItems).length) ops.push(areaCall("sync", "set", syncItems));
  if (Object.keys(localItems).length) ops.push(areaCall("local", "set", localItems));
  await Promise.all(ops);
}

/**
 * Removes keys from chrome.storage.sync / chrome.storage.local.
 */
async function storageRemove(keys) {
  const keyList = Array.isArray(keys) ? keys : [keys];
  const localKeys = keyList.filter((k) => LOCAL_ONLY_KEYS.has(k));
  const syncKeys = keyList.filter((k) => !LOCAL_ONLY_KEYS.has(k));
  const ops = [];
  if (syncKeys.length) ops.push(areaCall("sync", "remove", syncKeys));
  if (localKeys.length) ops.push(areaCall("local", "remove", localKeys));
  await Promise.all(ops);
}

/**
 * Clears both chrome.storage.sync and chrome.storage.local.
 */
async function storageClear() {
  await Promise.all([areaCall("sync", "clear"), areaCall("local", "clear")]);
}

/**
 * Request an optional browser permission if supported.
 */
async function requestOptionalPermission(permissionObj, unsupportedKey) {
  const permApi = extApi.permissions;
  if (!permApi?.request) {
    if (unsupportedKey && typeof alertPrompt === "function") {
      await alertPrompt(t(unsupportedKey));
    }
    return false;
  }
  try {
    // Call permissions.request() synchronously before any await so Firefox preserves the user gesture
    const requestPromise = isFirefox
      ? permApi.request(permissionObj).then((res) => Boolean(res)).catch((err) => {
        console.warn("permissions.request error:", err);
        return false;
      })
      : new Promise((resolve) => {
        permApi.request(permissionObj, (res) => {
          if (chrome.runtime?.lastError) {
            console.warn("permissions.request error:", chrome.runtime.lastError.message);
            resolve(false);
          } else {
            resolve(Boolean(res));
          }
        });
      });

    const granted = await requestPromise;
    if (!granted && unsupportedKey && typeof alertPrompt === "function") {
      await alertPrompt(t(unsupportedKey));
    }
    return granted;
  } catch (err) {
    console.warn("Permission request failed:", err);
    if (unsupportedKey && typeof alertPrompt === "function") {
      await alertPrompt(t(unsupportedKey));
    }
    return false;
  }
}

const SHORTCUT_SEARCH_KEY = "glassShortcutSearch";
const SHORTCUT_SETTINGS_KEY = "glassShortcutSettings";
const DEFAULT_SHORTCUTS = {
  [SHORTCUT_SEARCH_KEY]: "Mod+K",
  [SHORTCUT_SETTINGS_KEY]: "Mod+,",
};
const isMacPlatform = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");

const frostMarkShortcuts = {
  search: DEFAULT_SHORTCUTS[SHORTCUT_SEARCH_KEY],
  settings: DEFAULT_SHORTCUTS[SHORTCUT_SETTINGS_KEY],
};
window.frostMarkShortcuts = frostMarkShortcuts;

function normalizeShortcutKey(key) {
  if (!key) return "";
  if (key === " ") return "Space";
  return key.length === 1 ? key.toUpperCase() : key;
}

const CODE_TO_KEY = {
  Comma: ",",
  Period: ".",
  Slash: "/",
  Semicolon: ";",
  Quote: "'",
  BracketLeft: "[",
  BracketRight: "]",
  Backslash: "\\",
  Minus: "-",
  Equal: "=",
  Backquote: "`",
  Space: "Space",
};

function getShortcutKeyFromEvent(event, isAltGr) {
  if (isAltGr && event.code) {
    if (/^Key[A-Z]$/.test(event.code)) return event.code.slice(3);
    if (/^Digit\d$/.test(event.code)) return event.code.slice(5);
    if (CODE_TO_KEY[event.code]) return CODE_TO_KEY[event.code];
  }
  return normalizeShortcutKey(event.key);
}

function isAltOnlyShortcut(combo) {
  if (!combo || typeof combo !== "string") return false;
  const parts = combo.split("+");
  return parts.includes("Alt") && !parts.includes("Mod");
}

function eventToShortcut(event) {
  const key = event.key;
  if (
    !key ||
    key === "Control" ||
    key === "Meta" ||
    key === "Shift" ||
    key === "Alt" ||
    key === "AltGraph"
  ) {
    return null;
  }
  const isAltGr = Boolean(event.getModifierState?.("AltGraph"));
  const hasMod = (event.ctrlKey && !isAltGr) || event.metaKey;
  const hasAlt = event.altKey || isAltGr;
  const isFnKey = /^F\d{1,2}$/i.test(key);
  if (!hasMod && !hasAlt && !isFnKey) return null;

  const parts = [];
  if (hasMod) parts.push("Mod");
  if (hasAlt) parts.push("Alt");
  if (event.shiftKey) parts.push("Shift");
  parts.push(getShortcutKeyFromEvent(event, isAltGr));
  return parts.join("+");
}

function matchesShortcut(event, combo) {
  if (!combo || typeof combo !== "string") return false;
  const parts = combo.split("+");
  const wantKey = parts[parts.length - 1];
  const wantMod = parts.includes("Mod");
  const wantAlt = parts.includes("Alt");
  const wantShift = parts.includes("Shift");
  const isAltGr = Boolean(event.getModifierState?.("AltGraph"));
  const hasMod = (event.ctrlKey && !isAltGr) || event.metaKey;
  const hasAlt = event.altKey || isAltGr;
  return (
    hasMod === wantMod &&
    hasAlt === wantAlt &&
    event.shiftKey === wantShift &&
    getShortcutKeyFromEvent(event, isAltGr) === wantKey
  );
}

function formatShortcutLabel(combo) {
  if (!combo || typeof combo !== "string") return "";
  return combo
    .split("+")
    .map((p) => (p === "Mod" ? (isMacPlatform ? "⌘" : "Ctrl") : p))
    .join("+");
}

async function initShortcuts() {
  const data = await storageGet([SHORTCUT_SEARCH_KEY, SHORTCUT_SETTINGS_KEY]);
  frostMarkShortcuts.search = data[SHORTCUT_SEARCH_KEY] || DEFAULT_SHORTCUTS[SHORTCUT_SEARCH_KEY];
  frostMarkShortcuts.settings = data[SHORTCUT_SETTINGS_KEY] || DEFAULT_SHORTCUTS[SHORTCUT_SETTINGS_KEY];
}

if (extApi?.storage?.onChanged) {
  extApi.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync" && area !== "local") return;
    if (changes[SHORTCUT_SEARCH_KEY]) {
      frostMarkShortcuts.search = changes[SHORTCUT_SEARCH_KEY].newValue || DEFAULT_SHORTCUTS[SHORTCUT_SEARCH_KEY];
    }
    if (changes[SHORTCUT_SETTINGS_KEY]) {
      frostMarkShortcuts.settings = changes[SHORTCUT_SETTINGS_KEY].newValue || DEFAULT_SHORTCUTS[SHORTCUT_SETTINGS_KEY];
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  applyTranslations(document);
  initShortcuts();
});
