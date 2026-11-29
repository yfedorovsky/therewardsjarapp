import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void): () => void {
  const viewport = window.visualViewport;
  if (!viewport) return () => {};
  viewport.addEventListener('resize', onChange);
  viewport.addEventListener('scroll', onChange);
  return () => {
    viewport.removeEventListener('resize', onChange);
    viewport.removeEventListener('scroll', onChange);
  };
}

function getInset(): number {
  const viewport = window.visualViewport;
  // Pinch-zoom also shrinks the visual viewport; that isn't a keyboard.
  if (!viewport || viewport.scale > 1.01) return 0;
  const inset = Math.round(window.innerHeight - viewport.height - viewport.offsetTop);
  // Small differences are browser chrome showing/hiding, not a keyboard.
  return inset > 80 ? inset : 0;
}

/**
 * Height in px of the on-screen keyboard covering the bottom of the layout
 * viewport (0 when closed). Bottom-anchored UI uses it to stay above the
 * keyboard on browsers that overlay it instead of resizing the page.
 */
export function useKeyboardInset(): number {
  return useSyncExternalStore(subscribe, getInset, () => 0);
}
