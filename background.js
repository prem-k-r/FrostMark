const extApi = typeof browser !== "undefined" ? browser : chrome;

if (extApi.sidePanel?.setPanelBehavior) {
  extApi.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => { });
}

if (typeof browser !== "undefined" && browser.sidebarAction) {
  const actionApi = browser.browserAction || browser.action;
  actionApi?.onClicked?.addListener(() => {
    browser.sidebarAction.toggle();
  });
}

let contextMenuSetupPromise = null;

function setupContextMenu() {
  if (!extApi.contextMenus) return;
  if (contextMenuSetupPromise) return contextMenuSetupPromise;
  contextMenuSetupPromise = new Promise((resolve) => {
    extApi.contextMenus.removeAll(() => {
      void extApi.runtime?.lastError;
      extApi.contextMenus.create(
        {
          id: "frostmark-add-bookmark",
          title: extApi.i18n?.getMessage("addBookmarkContextMenu") || "Add to bookmarks",
          contexts: ["page", "link", "selection", "image"],
        },
        () => {
          void extApi.runtime?.lastError;
          contextMenuSetupPromise = null;
          resolve();
        }
      );
    });
  });
  return contextMenuSetupPromise;
}

extApi.runtime?.onInstalled?.addListener(setupContextMenu);
extApi.runtime?.onStartup?.addListener(setupContextMenu);

extApi.contextMenus?.onClicked?.addListener(async (info, tab) => {
  if (info.menuItemId !== "frostmark-add-bookmark") return;
  const url = info.linkUrl || info.pageUrl || tab?.url;
  if (!url || !/^https?:|^file:|^ftp:/i.test(url)) return;
  const getHostTitle = (rawUrl) => {
    try {
      return new URL(rawUrl).hostname.replace(/^www\./i, "") || rawUrl;
    } catch {
      return rawUrl;
    }
  };
  const title = info.linkUrl
    ? (info.linkText || info.selectionText || getHostTitle(url))
    : (tab?.title || getHostTitle(url));

  try {
    if (typeof browser !== "undefined") {
      await browser.bookmarks.create({ title, url });
    } else {
      chrome.bookmarks.create({ title, url });
    }
  } catch (err) {
    console.warn("Failed to add bookmark from context menu:", err);
  }
});
