export type SectionId = 'profile' | 'update' | 'plan';

/** The page sections the sidebar links to. Each id matches a Card's id. */
export const NAV_SECTIONS: readonly { id: SectionId; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'update', label: 'Life update' },
  { id: 'plan', label: 'Learning plan' },
];

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * On one-column layouts the plan sits below the form, so after an update
 * the page scrolls to it. On wide screens both are already visible.
 */
export function scrollToPlanOnNarrowScreens(): void {
  if (window.matchMedia('(min-width: 1280px)').matches) return;
  document.getElementById('plan')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

/** Scrolls to a section, gives it a short glow, and moves keyboard focus to it. */
export function revealSection(id: SectionId): void {
  const element = document.getElementById(id);
  if (element === null) return;

  const reduceMotion = prefersReducedMotion();
  element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  element.focus({ preventScroll: true });
  window.history.replaceState(null, '', `#${id}`);

  if (!reduceMotion) {
    element.animate(
      [{ boxShadow: '0 0 0 10px rgb(99 102 241 / 0.35)' }, { boxShadow: '0 0 0 0 rgb(99 102 241 / 0)' }],
      { duration: 1200, easing: 'ease-out' },
    );
  }
}
