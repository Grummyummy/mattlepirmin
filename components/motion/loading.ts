/**
 * Tiny signal between the hero 3D layer and the loading screen.
 * A flag on window covers the case where the hero is ready before the loader listens.
 */
declare global {
  interface Window {
    __pmHeroReady?: boolean;
  }
}

export const HERO_READY_EVENT = "pm:hero-ready";
export const LOADED_KEY = "pm-loaded";

export function signalHeroReady() {
  if (window.__pmHeroReady) return;
  window.__pmHeroReady = true;
  window.dispatchEvent(new Event(HERO_READY_EVENT));
}
