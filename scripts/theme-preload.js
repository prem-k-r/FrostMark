(function () {
  try {
    const theme = localStorage.getItem("fm_theme");
    if (theme === "light" || theme === "dark" || theme === "system") {
      document.body.dataset.theme = theme;
      document.body.dataset.resolvedTheme =
        theme === "system"
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : theme;
    }

    const accent = localStorage.getItem("fm_accent");
    if (accent) {
      document.body.dataset.accent = accent;
      if (accent === "custom") {
        const custom = localStorage.getItem("fm_custom_accent");
        if (custom) {
          document.body.style.setProperty("--c-action", custom);
          const text = localStorage.getItem("fm_custom_accent_text");
          if (text) document.body.style.setProperty("--c-action-text", text);
        }
      }
    }

    const blur = localStorage.getItem("fm_backdrop_blur");
    if (blur !== null) {
      const clamped = Math.min(24, Math.max(0, Number(blur) || 0));
      document.body.style.setProperty("--backdrop-blur", `${clamped}px`);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
})();
