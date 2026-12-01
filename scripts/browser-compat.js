/* FrostMark — Cross-browser (Chromium & Firefox) API, Storage, and i18n Layer */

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

/**
 * Promise wrapper for chrome.storage.local.get
 */
function storageGet(keys) {
  return new Promise((resolve) => {
    if (!extApi?.storage?.local) {
      resolve({});
      return;
    }
    try {
      const maybePromise = extApi.storage.local.get(keys, (result) => {
        if (extApi.runtime?.lastError) {
          console.warn("storage.local.get error:", extApi.runtime.lastError);
          resolve({});
        } else {
          resolve(result || {});
        }
      });
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(resolve).catch(() => resolve({}));
      }
    } catch (err) {
      console.warn("storage.local.get failed:", err);
      resolve({});
    }
  });
}

/**
 * Promise wrapper for chrome.storage.local.set
 */
function storageSet(items) {
  return new Promise((resolve, reject) => {
    if (!extApi?.storage?.local) {
      resolve();
      return;
    }
    try {
      const maybePromise = extApi.storage.local.set(items, () => {
        if (extApi.runtime?.lastError) {
          reject(extApi.runtime.lastError);
        } else {
          resolve();
        }
      });
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(resolve).catch(reject);
      }
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Promise wrapper for chrome.storage.local.remove
 */
function storageRemove(keys) {
  return new Promise((resolve) => {
    if (!extApi?.storage?.local) {
      resolve();
      return;
    }
    try {
      const maybePromise = extApi.storage.local.remove(keys, () => resolve());
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(resolve).catch(() => resolve());
      }
    } catch {
      resolve();
    }
  });
}

/**
 * Promise wrapper for chrome.storage.local.clear
 */
function storageClear() {
  return new Promise((resolve) => {
    if (!extApi?.storage?.local) {
      resolve();
      return;
    }
    try {
      const maybePromise = extApi.storage.local.clear(() => resolve());
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(resolve).catch(() => resolve());
      }
    } catch {
      resolve();
    }
  });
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
    if (permApi.contains) {
      const alreadyGranted = await new Promise((resolve) => {
        if (isFirefox) {
          permApi.contains(permissionObj).then(resolve).catch(() => resolve(false));
        } else {
          permApi.contains(permissionObj, (res) => resolve(Boolean(res)));
        }
      });
      if (alreadyGranted) return true;
    }

    const granted = await new Promise((resolve) => {
      if (isFirefox) {
        permApi.request(permissionObj).then((res) => resolve(Boolean(res))).catch(() => resolve(false));
      } else {
        permApi.request(permissionObj, (res) => {
          if (chrome.runtime?.lastError) {
            console.warn("permissions.request error:", chrome.runtime.lastError.message);
            resolve(false);
          } else {
            resolve(Boolean(res));
          }
        });
      }
    });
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
