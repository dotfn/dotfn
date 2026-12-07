// Shared by the blocking <head> script (components/document-shell.tsx) and the client
// ThemeProvider. Kept out of the 'use client' module so the server layout gets real strings.
export const THEME_STORAGE_KEY = 'theme';
export const THEME_DARK_MQ = '(prefers-color-scheme: dark)';

/**
 * Runs while the browser parses <head>, before first paint: resolves the stored setting
 * (or the system preference) and applies it the same way `applyThemeToDom` does, so the
 * server HTML never paints in the wrong (or half-dark) theme before React hydrates.
 */
export const THEME_INIT_SCRIPT = `(function(){var t;try{t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)})}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia(${JSON.stringify(
  THEME_DARK_MQ,
)}).matches?"dark":"light";var d=document.documentElement;d.setAttribute("data-theme",t);d.style.colorScheme=t})()`;
