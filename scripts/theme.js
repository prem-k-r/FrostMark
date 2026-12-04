/* Frostmark — Liquid Glass Theme, Accent & Backdrop Manager */

(function () {
  const THEME_KEY = "glassTheme";
  const ACCENT_KEY = "glassAccent";
  const CUSTOM_ACCENT_KEY = "glassCustomAccent";
  const BACKDROP_KEY = "glassBackdrop";
  const CUSTOM_BACKDROP_KEY = "glassCustomBackdrop";
  const BACKDROP_BLUR_KEY = "glassBackdropBlur";

  const VALID_THEMES = ["light", "dark", "system"];
  const VALID_ACCENTS = ["blue", "rose", "amber", "violet", "teal", "custom"];

  const switcher = document.getElementById("themeSwitcher");
  const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  let currentTheme = "light";
  let isThemeInitialized = false;

  function resolveTheme(theme) {
    if (theme === "system") {
      return systemDarkQuery.matches ? "dark" : "light";
    }
    return theme === "dark" ? "dark" : "light";
  }

  function applyTheme(theme) {
    const chosen = VALID_THEMES.includes(theme) ? theme : "light";
    currentTheme = chosen;
    document.body.dataset.theme = chosen;
    const prevResolved = document.body.dataset.resolvedTheme;
    const nextResolved = resolveTheme(chosen);

    if (isThemeInitialized && prevResolved !== nextResolved) {
      document.body.classList.add("is-theme-switching");
      document.body.dataset.resolvedTheme = nextResolved;
      void document.body.offsetHeight;
      requestAnimationFrame(() => {
        document.body.classList.remove("is-theme-switching");
      });
    } else {
      document.body.dataset.resolvedTheme = nextResolved;
    }

    if (switcher) {
      const targetRadio = switcher.querySelector(`input[name="theme"][value="${chosen}"]`);
      if (targetRadio && !targetRadio.checked) {
        targetRadio.checked = true;
      }
    }

    try {
      localStorage.setItem("fm_theme", chosen);
    } catch {
      // Ignore storage errors
    }
  }

  function getContrastText(hex) {
    const clean = String(hex || "").replace("#", "");
    if (clean.length !== 6) return "#ffffff";
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance > 0.62 ? "#1b1b1d" : "#ffffff";
  }

  function applyAccent(accent, customColor) {
    const chosen = VALID_ACCENTS.includes(accent) ? accent : "teal";
    document.body.dataset.accent = chosen;

    const customSwatch = document.getElementById("customAccentSwatch");
    const picker = document.getElementById("accentColorPicker");

    if (chosen === "custom" && /^#[0-9a-f]{6}$/i.test(customColor || "")) {
      const textColor = getContrastText(customColor);
      document.body.style.setProperty("--c-action", customColor);
      document.body.style.setProperty("--c-action-text", textColor);
      if (customSwatch) {
        customSwatch.style.setProperty("--swatch-color", customColor);
        customSwatch.classList.add("has-custom");
      }
      if (picker) picker.value = customColor;
      try {
        localStorage.setItem("fm_accent", chosen);
        localStorage.setItem("fm_custom_accent", customColor);
        localStorage.setItem("fm_custom_accent_text", textColor);
      } catch {
        // Ignore storage errors
      }
    } else {
      document.body.style.removeProperty("--c-action");
      document.body.style.removeProperty("--c-action-text");
      if (customSwatch) customSwatch.classList.remove("has-custom");
      try {
        localStorage.setItem("fm_accent", chosen);
        localStorage.removeItem("fm_custom_accent");
        localStorage.removeItem("fm_custom_accent_text");
      } catch {
        // Ignore storage errors
      }
    }

    document.querySelectorAll(".accent-swatch").forEach((btn) => {
      const isMatch = btn.dataset.accent === chosen;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-checked", String(isMatch));
    });
  }

  function applyBackdrop(backdrop, customDataUrl) {
    if (backdrop === "custom" && customDataUrl) {
      document.body.dataset.backdrop = "custom";
      document.body.style.setProperty("--custom-bg-image", `url("${customDataUrl}")`);
    } else {
      document.body.style.removeProperty("--custom-bg-image");
      document.body.dataset.backdrop = backdrop === "none" ? "none" : "mesh";
    }
  }

  function applyBackdropBlur(blurPx) {
    const clamped = Math.min(24, Math.max(0, Number(blurPx) || 0));
    document.body.style.setProperty("--backdrop-blur", `${clamped}px`);
    const range = document.getElementById("backdropBlurRange");
    const label = document.getElementById("backdropBlurValue");
    if (range) range.value = String(clamped);
    if (label) label.textContent = `${clamped}px`;
    try {
      localStorage.setItem("fm_backdrop_blur", String(clamped));
    } catch {
      // Ignore storage errors
    }
  }

  systemDarkQuery.addEventListener("change", () => {
    if (currentTheme === "system") {
      applyTheme("system");
    }
  });

  function trackPrevious(el) {
    if (!el) return;
    const radios = el.querySelectorAll('input[type="radio"]');
    let previousValue = null;

    const initiallyChecked = el.querySelector('input[type="radio"]:checked');
    if (initiallyChecked) {
      previousValue = initiallyChecked.getAttribute("c-option");
      el.setAttribute("c-previous", previousValue);
    }

    radios.forEach((radio) => {
      radio.addEventListener("change", async () => {
        if (radio.checked) {
          el.setAttribute("c-previous", previousValue ?? "");
          previousValue = radio.getAttribute("c-option");
          applyTheme(radio.value);
          await storageSet({ [THEME_KEY]: radio.value });
        }
      });
    });
  }

  async function initThemeAndBackdrop() {
    const data = await storageGet([THEME_KEY, ACCENT_KEY, CUSTOM_ACCENT_KEY, BACKDROP_KEY, CUSTOM_BACKDROP_KEY, BACKDROP_BLUR_KEY]);
    const savedTheme = VALID_THEMES.includes(data[THEME_KEY]) ? data[THEME_KEY] : "light";
    applyTheme(savedTheme);

    if (switcher) {
      const checked = switcher.querySelector('input[type="radio"]:checked');
      if (checked) {
        switcher.setAttribute("c-previous", checked.getAttribute("c-option"));
      }
    }

    const savedAccent = VALID_ACCENTS.includes(data[ACCENT_KEY]) ? data[ACCENT_KEY] : "teal";
    applyAccent(savedAccent, data[CUSTOM_ACCENT_KEY]);

    const savedBackdrop = data[BACKDROP_KEY] || "mesh";
    applyBackdrop(savedBackdrop, data[CUSTOM_BACKDROP_KEY]);
    applyBackdropBlur(data[BACKDROP_BLUR_KEY] ?? 0);
    isThemeInitialized = true;
  }

  if (extApi?.storage?.onChanged) {
    extApi.storage.onChanged.addListener((changes, area) => {
      if (area !== "sync" && area !== "local") return;
      if (changes[THEME_KEY]) {
        applyTheme(changes[THEME_KEY].newValue);
      }
      if (changes[ACCENT_KEY] || changes[CUSTOM_ACCENT_KEY]) {
        storageGet([ACCENT_KEY, CUSTOM_ACCENT_KEY]).then((data) => {
          applyAccent(data[ACCENT_KEY] || "teal", data[CUSTOM_ACCENT_KEY]);
        });
      }
      if (changes[BACKDROP_KEY] || changes[CUSTOM_BACKDROP_KEY]) {
        storageGet([BACKDROP_KEY, CUSTOM_BACKDROP_KEY]).then((data) => {
          applyBackdrop(data[BACKDROP_KEY] || "mesh", data[CUSTOM_BACKDROP_KEY]);
        });
      }
      if (changes[BACKDROP_BLUR_KEY]) {
        applyBackdropBlur(changes[BACKDROP_BLUR_KEY].newValue);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThemeAndBackdrop().then(() => trackPrevious(switcher));
  });

  window.frostMarkTheme = {
    applyTheme,
    applyAccent,
    applyBackdrop,
    applyBackdropBlur,
    initThemeAndBackdrop,
    THEME_KEY,
    ACCENT_KEY,
    CUSTOM_ACCENT_KEY,
    BACKDROP_KEY,
    CUSTOM_BACKDROP_KEY,
    BACKDROP_BLUR_KEY,
  };
})();
