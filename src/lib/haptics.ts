/**
 * Haptic feedback. Gracefully degrades to a no-op where unsupported.
 *
 * Android and desktop browsers have the Vibration API. iOS Safari does not, but
 * since iOS 17.4 it plays a system haptic tick when a switch-style checkbox is
 * toggled, and toggling a hidden one through its label is enough to trigger
 * it. That gives iPhones a single light tick per call; it only fires while
 * handling a touch, so feedback that happens later (a coin landing) is felt on
 * Android but may be silent on iOS.
 */

import { readSetting, writeSetting } from './storage';

const HAPTICS_KEY = 'hapticsEnabled';

let enabled = readSetting(HAPTICS_KEY) !== 'false';

export function isHapticsEnabled(): boolean {
  return enabled;
}

export function setHapticsEnabled(value: boolean): void {
  enabled = value;
  writeSetting(HAPTICS_KEY, String(value));
  if (value) hapticMedium();
}

function iosTick(): void {
  const label = document.createElement('label');
  label.setAttribute('aria-hidden', 'true');
  label.style.display = 'none';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  label.appendChild(input);
  document.head.appendChild(label);
  label.click();
  label.remove();
}

function vibrate(pattern: number | number[]): void {
  if (!enabled) return;
  try {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
      return;
    }
    // Touch devices without the Vibration API: in practice, iPhones and iPads.
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    const pulses = typeof pattern === 'number' ? 1 : Math.min(3, Math.ceil(pattern.length / 2));
    for (let i = 0; i < pulses; i++) {
      if (i === 0) iosTick();
      else window.setTimeout(iosTick, i * 110);
    }
  } catch {
    // Silently ignore — unsupported or denied
  }
}

/** Light tap — button press, tab switch */
export function hapticLight(): void {
  vibrate(10);
}

/** Medium tap — coin tap, card tap */
export function hapticMedium(): void {
  vibrate(20);
}

/** Heavy tap — a star landing in the jar */
export function hapticHeavy(): void {
  vibrate([15, 30, 15]);
}

/** Celebratory pattern — task completion, reward redemption */
export function hapticSuccess(): void {
  vibrate([10, 50, 20, 50, 30]);
}
