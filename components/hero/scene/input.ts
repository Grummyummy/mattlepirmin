/**
 * Mutable input shared between DOM listeners and the render loop.
 * Deliberately not React state: it changes every frame and must never trigger a re-render.
 */
export const heroInput = {
  /** Pointer in normalised device coords, -1…1 (0 = centre). */
  px: 0,
  py: 0,
  /** Hero scroll progress, 0 at top → 1 when the hero has scrolled out. */
  scroll: 0,
  /** True while the pointer is over the sculpture (raycast). Read by the cursor in Phase 04. */
  hovering: false,
};

export function bindHeroInput(): () => void {
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    heroInput.px = (e.clientX / window.innerWidth) * 2 - 1;
    heroInput.py = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  const onScroll = () => {
    heroInput.scroll = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
  };
  onScroll();
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("scroll", onScroll);
  };
}
