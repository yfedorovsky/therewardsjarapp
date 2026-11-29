/**
 * localStorage wrappers for small UI preferences. Storage can throw (private
 * browsing, blocked site data), and a preference is never worth crashing over.
 */

export function readSetting(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSetting(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Preference just won't persist.
  }
}
