import { registerSW } from 'virtual:pwa-register';

const HOURLY = 60 * 60 * 1000;

/**
 * Keeps the installed app current. The service worker serves the app from its
 * cache (that is what makes it work offline), so without this a phone keeps
 * showing whatever version it first downloaded.
 *
 * - A new version is applied as soon as it has downloaded: the page reloads
 *   itself once, onto the new code.
 * - Browsers only look for a new version when a page loads. A home-screen app
 *   is usually resumed rather than reloaded, so we also check every time the
 *   app comes back to the foreground, and hourly while it stays open.
 */
export function keepAppUpdated(): void {
  registerSW({
    immediate: true,
    onRegisteredSW(_scriptUrl, registration) {
      if (!registration) return;
      const check = () => {
        if (document.visibilityState === 'visible' && navigator.onLine) {
          registration.update().catch(() => {});
        }
      };
      document.addEventListener('visibilitychange', check);
      window.setInterval(check, HOURLY);
    },
  });
}
