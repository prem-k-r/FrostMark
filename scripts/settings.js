/* Frostmark — Settings Drawer, Sync, Backup & Restore */

(function () {
  const settingsPanel = document.getElementById("settingsPanel");
  const openSettingsBtn = document.getElementById("openSettingsBtn");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");

  // Backdrop & Accent controls
  const uploadBackdropBtn = document.getElementById("uploadBackdropBtn");
  const clearBackdropBtn = document.getElementById("clearBackdropBtn");
  const backdropFileInput = document.getElementById("backdropFileInput");
  const backdropBlurRange = document.getElementById("backdropBlurRange");
  const accentSwatches = document.getElementById("accentSwatches");

  // Behavior & Bookmark toggles
  const openInNewTabCheckbox = document.getElementById("openInNewTabCheckbox");
  const settingsShowFavorites = document.getElementById("settingsShowFavorites");
  const settingsShowRecent = document.getElementById("settingsShowRecent");
  const settingsShowReadingList = document.getElementById("settingsShowReadingList");
  const settingsShowReadingListRow = document.getElementById("settingsShowReadingListRow");
  const settingsShowHistory = document.getElementById("settingsShowHistory");
  const settingsShowFolderCount = document.getElementById("settingsShowFolderCount");
  const settingsShowMostVisited = document.getElementById("settingsShowMostVisited");

  // Backup & Reset
  const backupBtn = document.getElementById("backupBtn");
  const restoreBtn = document.getElementById("restoreBtn");
  const restoreFileInput = document.getElementById("restoreFileInput");
  const exportBookmarksBtn = document.getElementById("exportBookmarksBtn");
  const importBookmarksBtn = document.getElementById("importBookmarksBtn");
  const importBookmarksInput = document.getElementById("importBookmarksInput");
  const readingListImportExportGroup = document.getElementById("readingListImportExportGroup");
  const exportReadingListBtn = document.getElementById("exportReadingListBtn");
  const importReadingListBtn = document.getElementById("importReadingListBtn");
  const importReadingListInput = document.getElementById("importReadingListInput");
  const resetSettingsBtn = document.getElementById("resetSettingsBtn");

  function openSettings() {
    syncSettingsUI();
    settingsPanel.classList.add("open");
    settingsPanel.setAttribute("aria-hidden", "false");
    closeSettingsBtn.focus({ preventScroll: true });
  }

  function closeSettings() {
    settingsPanel.classList.remove("open");
    settingsPanel.setAttribute("aria-hidden", "true");
    openSettingsBtn.focus({ preventScroll: true });
  }

  function syncSettingsUI() {
    const bm = window.frostMarkBookmarks;
    if (!bm) return;
    openInNewTabCheckbox.checked = bm.state.openInNewTab;
    settingsShowFavorites.checked = bm.state.showFavorites;
    settingsShowRecent.checked = bm.state.showRecent;
    settingsShowReadingList.checked = bm.state.showReadingList;
    if (settingsShowHistory) settingsShowHistory.checked = bm.state.showHistory;
    settingsShowFolderCount.checked = bm.state.showFolderCount;
    if (settingsShowMostVisited) settingsShowMostVisited.checked = bm.state.showMostVisited;

    if (!isChromiumBased || isOpera) {
      if (settingsShowReadingListRow) settingsShowReadingListRow.style.display = "none";
      if (readingListImportExportGroup) readingListImportExportGroup.style.display = "none";
    }
  }

  openSettingsBtn.addEventListener("click", openSettings);
  closeSettingsBtn.addEventListener("click", closeSettings);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && settingsPanel.classList.contains("open")) {
      const promptModal = document.getElementById("prompt-modal-container");
      if (promptModal?.style.display === "flex") return;
      event.preventDefault();
      closeSettings();
    }
  });

  // Collapsible sections
  settingsPanel.querySelectorAll(".section-header").forEach((header) => {
    const toggle = () => header.closest(".section-card")?.classList.toggle("expanded");
    header.addEventListener("click", toggle);
    header.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });

  // Accent swatches & custom color picker
  const accentColorPicker = document.getElementById("accentColorPicker");

  accentSwatches?.addEventListener("click", async (event) => {
    const btn = event.target.closest(".accent-swatch");
    if (!btn || btn.dataset.accent === "custom") return;
    const accent = btn.dataset.accent;
    const { ACCENT_KEY, applyAccent } = window.frostMarkTheme;
    applyAccent(accent);
    await storageSet({ [ACCENT_KEY]: accent });
  });

  accentColorPicker?.addEventListener("input", (event) => {
    window.frostMarkTheme.applyAccent("custom", event.target.value);
  });

  accentColorPicker?.addEventListener("change", async (event) => {
    const color = event.target.value;
    const { ACCENT_KEY, CUSTOM_ACCENT_KEY, applyAccent } = window.frostMarkTheme;
    applyAccent("custom", color);
    await storageSet({ [ACCENT_KEY]: "custom", [CUSTOM_ACCENT_KEY]: color });
  });

  // Backdrop controls
  uploadBackdropBtn.addEventListener("click", () => backdropFileInput.click());

  backdropFileInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    backdropFileInput.value = "";
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      const { BACKDROP_KEY, CUSTOM_BACKDROP_KEY, applyBackdrop } = window.frostMarkTheme;
      try {
        await storageSet({
          [BACKDROP_KEY]: "custom",
          [CUSTOM_BACKDROP_KEY]: dataUrl,
        });
        applyBackdrop("custom", dataUrl);
      } catch (err) {
        console.warn("Unable to save backdrop image:", err);
      }
    };
    reader.readAsDataURL(file);
  });

  clearBackdropBtn.addEventListener("click", async () => {
    const { BACKDROP_KEY, CUSTOM_BACKDROP_KEY, applyBackdrop } = window.frostMarkTheme;
    await storageRemove([CUSTOM_BACKDROP_KEY]);
    await storageSet({ [BACKDROP_KEY]: "mesh" });
    applyBackdrop("mesh", null);
  });

  backdropBlurRange?.addEventListener("input", () => {
    window.frostMarkTheme.applyBackdropBlur(backdropBlurRange.value);
  });

  backdropBlurRange?.addEventListener("change", async () => {
    const val = Number(backdropBlurRange.value) || 0;
    await storageSet({ [window.frostMarkTheme.BACKDROP_BLUR_KEY]: val });
  });

  // Bookmark & Behavior toggles
  openInNewTabCheckbox.addEventListener("change", async () => {
    const bm = window.frostMarkBookmarks;
    bm.state.openInNewTab = openInNewTabCheckbox.checked;
    await storageSet({ [bm.KEYS.OPEN_IN_NEW_TAB]: bm.state.openInNewTab });
  });

  settingsShowFavorites.addEventListener("change", async () => {
    const bm = window.frostMarkBookmarks;
    bm.state.showFavorites = settingsShowFavorites.checked;
    await storageSet({ [bm.KEYS.SHOW_FAVORITES]: bm.state.showFavorites });
    bm.syncMenuControlsFromState();
    bm.loadBookmarks();
  });

  settingsShowRecent.addEventListener("change", async () => {
    const bm = window.frostMarkBookmarks;
    bm.state.showRecent = settingsShowRecent.checked;
    await storageSet({ [bm.KEYS.SHOW_RECENT]: bm.state.showRecent });
    bm.syncMenuControlsFromState();
    bm.loadBookmarks();
  });

  settingsShowReadingList.addEventListener("change", async () => {
    const bm = window.frostMarkBookmarks;
    if (settingsShowReadingList.checked) {
      const allowed = await bm.ensureReadingListPermission();
      if (!allowed) {
        settingsShowReadingList.checked = false;
        bm.state.showReadingList = false;
        await storageSet({ [bm.KEYS.SHOW_READING_LIST]: false });
        return;
      }
    }
    bm.state.showReadingList = settingsShowReadingList.checked;
    await storageSet({ [bm.KEYS.SHOW_READING_LIST]: bm.state.showReadingList });
    bm.syncMenuControlsFromState();
    bm.loadBookmarks();
  });

  settingsShowHistory?.addEventListener("change", async () => {
    const bm = window.frostMarkBookmarks;
    if (settingsShowHistory.checked) {
      const allowed = await bm.ensureHistoryPermission();
      if (!allowed) {
        settingsShowHistory.checked = false;
        bm.state.showHistory = false;
        await storageSet({ [bm.KEYS.SHOW_HISTORY]: false });
        bm.syncMenuControlsFromState();
        return;
      }
    }
    bm.state.showHistory = settingsShowHistory.checked;
    await storageSet({ [bm.KEYS.SHOW_HISTORY]: bm.state.showHistory });
    bm.syncMenuControlsFromState();
    bm.loadBookmarks();
  });

  settingsShowFolderCount.addEventListener("change", async () => {
    const bm = window.frostMarkBookmarks;
    bm.state.showFolderCount = settingsShowFolderCount.checked;
    await storageSet({ [bm.KEYS.SHOW_FOLDER_COUNT]: bm.state.showFolderCount });
    bm.syncMenuControlsFromState();
    bm.loadBookmarks();
  });

  settingsShowMostVisited?.addEventListener("change", async () => {
    const bm = window.frostMarkBookmarks;
    if (settingsShowMostVisited.checked) {
      const allowed = await bm.ensureTopSitesPermission();
      if (!allowed) {
        settingsShowMostVisited.checked = false;
        bm.state.showMostVisited = false;
        await storageSet({ [bm.KEYS.SHOW_MOST_VISITED]: false });
        bm.syncMenuControlsFromState();
        return;
      }
    }
    bm.state.showMostVisited = settingsShowMostVisited.checked;
    await storageSet({ [bm.KEYS.SHOW_MOST_VISITED]: bm.state.showMostVisited });
    bm.syncMenuControlsFromState();
    bm.loadBookmarks();
  });

  // Backup & Restore
  backupBtn.addEventListener("click", async () => {
    const allData = await storageGet(null);
    const payload = {
      app: "FrostMark",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: allData,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `frostmark-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  restoreBtn.addEventListener("click", () => restoreFileInput.click());

  restoreFileInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    restoreFileInput.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result);
        const data = parsed?.app === "FrostMark" && parsed.data && typeof parsed.data === "object"
          ? parsed.data
          : null;
        if (!data) {
          await alertPrompt(t("restoreInvalid"));
          return;
        }
        await storageClear();
        await storageSet(data);
        await window.frostMarkTheme.initThemeAndBackdrop();
        await window.frostMarkBookmarks.initBookmarks();
        syncSettingsUI();
        await alertPrompt(t("restoreSuccess"));
      } catch {
        await alertPrompt(t("restoreInvalid"));
      }
    };
    reader.readAsText(file);
  });

  // Independent Reading List Export & Import (JSON)
  exportReadingListBtn?.addEventListener("click", async () => {
    const json = await window.frostMarkBookmarks.exportReadingListJson();
    if (!json) return;
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `frostmark-reading-list-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  importReadingListBtn?.addEventListener("click", () => importReadingListInput?.click());

  importReadingListInput?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    importReadingListInput.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const count = await window.frostMarkBookmarks.importReadingListJson(String(reader.result || ""));
        if (count === -1) return;
        if (count === null) {
          await alertPrompt(t("importReadingListInvalid"));
        } else {
          await alertPrompt(t("importReadingListSuccess", [String(count)]));
        }
      } catch (err) {
        console.error("Import reading list failed:", err);
        await alertPrompt(t("importReadingListInvalid"));
      }
    };
    reader.readAsText(file);
  });

  resetSettingsBtn.addEventListener("click", async () => {
    if (!(await confirmPrompt(t("resetConfirm")))) return;
    await storageClear();
    await window.frostMarkTheme.initThemeAndBackdrop();
    await window.frostMarkBookmarks.initBookmarks();
    syncSettingsUI();
  });

  // Export & Import Bookmarks (HTML)
  exportBookmarksBtn?.addEventListener("click", async () => {
    const html = await window.frostMarkBookmarks.exportBookmarksHtml();
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `frostmark-bookmarks-${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
  });

  importBookmarksBtn?.addEventListener("click", () => importBookmarksInput?.click());

  importBookmarksInput?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    importBookmarksInput.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const result = await window.frostMarkBookmarks.importBookmarksHtml(String(reader.result || ""));
        if (result.bookmarks === 0 && result.folders === 0) {
          await alertPrompt(t("importBookmarksInvalid"));
        } else {
          await alertPrompt(
            t("importBookmarksSuccess", [String(result.bookmarks), String(result.folders)])
          );
        }
      } catch (err) {
        console.error("Import bookmarks failed:", err);
        await alertPrompt(t("importBookmarksInvalid"));
      }
    };
    reader.readAsText(file);
  });

  document.addEventListener("DOMContentLoaded", syncSettingsUI);
})();
