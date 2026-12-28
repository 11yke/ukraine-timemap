export const THEMES = ["light", "dim", "dark"];

const STORAGE_KEY = "timemapTheme";

/** The reader's own choice, else what their device asks for */
export function getPreferredTheme() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (THEMES.includes(stored)) return stored;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

export function saveTheme(theme) {
  localStorage.setItem(STORAGE_KEY, theme);
}
