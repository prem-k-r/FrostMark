/* Frostmark — Cross-browser API, Storage & i18n Layer */

const extApi = typeof browser !== "undefined" ? browser : chrome;
const isFirefox = navigator.userAgent.toLowerCase().includes("firefox");
const isOpera = navigator.userAgent.includes("OPR/");
const isChromiumBased = !isFirefox && typeof chrome !== "undefined";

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
  return key;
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

function areaCall(area, method, ...args) {
  const store = extApi?.storage?.[area] || extApi?.storage?.local;
  if (!store?.[method]) return Promise.resolve(method === "get" ? {} : undefined);
  return new Promise((resolve, reject) => {
    try {
      const maybePromise = store[method](...args, (result) => {
        if (extApi.runtime?.lastError) {
          if (method === "get") resolve({});
          else reject(extApi.runtime.lastError);
        } else {
          resolve(result ?? (method === "get" ? {} : undefined));
        }
      });
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(resolve).catch((err) => {
          if (method === "get") resolve({});
          else reject(err);
        });
      }
    } catch (err) {
      if (method === "get") resolve({});
      else reject(err);
    }
  });
}

/**
 * Reads keys from chrome.storage.sync (or chrome.storage.local for large wallpaper data).
 */
async function storageGet(keys) {
  if (keys == null) {
    const [syncData, localData] = await Promise.all([
      areaCall("sync", "get", null),
      areaCall("local", "get", null),
    ]);
    return { ...syncData, ...localData };
  }

  const keyList = Array.isArray(keys) ? keys : [keys];
  const localKeys = keyList.filter((k) => LOCAL_ONLY_KEYS.has(k));
  const syncKeys = keyList.filter((k) => !LOCAL_ONLY_KEYS.has(k));

  const [syncData, localData] = await Promise.all([
    syncKeys.length ? areaCall("sync", "get", syncKeys) : Promise.resolve({}),
    localKeys.length ? areaCall("local", "get", localKeys) : Promise.resolve({}),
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

document.addEventListener("DOMContentLoaded", () => {
  applyTranslations(document);
});
