/**
 * Server-safe theme constants (no "use client"), so the root layout can inline the script.
 */
export const THEME_STORAGE_KEY = "pm-theme";

/** Runs in <head> before paint. Kept tiny and dependency-free on purpose. */
export const THEME_SCRIPT = `(function(){try{var k="${THEME_STORAGE_KEY}",t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.setAttribute("data-theme",t)}catch(e){document.documentElement.setAttribute("data-theme","dark")}})();`;


/**
 * Loading screen gate (runs before first paint, see components/motion/Loader.tsx):
 * only on the first home-page visit of a session, without #hash and without reduced motion.
 * Hard failsafe: the attribute is removed after 9 s even if no JavaScript bundle ever runs.
 */
export const LOADER_SCRIPT = `(function(){try{var r=document.documentElement;if(/^\\/(de|en)\\/?$/.test(location.pathname)&&!location.hash&&!sessionStorage.getItem("pm-loaded")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){r.setAttribute("data-loading","");setTimeout(function(){r.removeAttribute("data-loading")},9000)}}catch(e){}})();`;
