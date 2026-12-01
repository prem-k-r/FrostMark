const extApi = typeof browser !== "undefined" ? browser : chrome;

// Chromium: open side panel when clicking the toolbar action icon
if (extApi.sidePanel && typeof extApi.sidePanel.setPanelBehavior === "function") {
    extApi.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
}

// Firefox: toggle sidebar when clicking the toolbar action icon
if (typeof browser !== "undefined" && browser.sidebarAction && browser.action) {
    browser.action.onClicked.addListener(() => {
        browser.sidebarAction.toggle();
    });
}
