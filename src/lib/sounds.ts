/**
 * Sound effects using the Web Audio API.
 * All sounds are generated programmatically — no external audio files.
 * Gracefully degrades to no-op on unsupported devices.
 *
 * Browsers only let an AudioContext produce sound once it has been created or
 * resumed during a user gesture. `installAudioUnlock()` does that on the first
 * tap anywhere, so sounds triggered later from async code (after a database
 * write, at the end of an animation) still play.
 */

import { readSetting, writeSetting } from './storage';

const SOUND_KEY = 'soundEnabled';

let enabled = readSetting(SOUND_KEY) !== 'false';
let ctx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx || ctx.state === 'closed') {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      noiseBuffer = null;
    }
    // iOS suspends the context when the app is backgrounded; nodes scheduled
    // now simply start once resume() settles.
    if (ctx.state !== 'running') {
      void ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

/** Create/resume the AudioContext on user gestures until it is running. */
export function installAudioUnlock(): void {
  const events = ['pointerup', 'touchend', 'click', 'keydown'] as const;
  const unlock = () => {
    if (!enabled) return;
    const ac = getCtx();
    if (ac?.state === 'running') {
      events.forEach((type) => document.removeEventListener(type, unlock, true));
    }
  };
  events.forEach((type) => document.addEventListener(type, unlock, true));
}

export function isSoundEnabled(): boolean {
  return enabled;
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
  writeSetting(SOUND_KEY, String(value));
  if (value) getCtx();
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume: number = 0.15,
  delay: number = 0,
): void {
  if (!enabled) return;
  const ac = getCtx();
  if (!ac) return;

  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const start = ac.currentTime + delay;
    const end = start + duration / 1000;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, end);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(end + 0.05);
  } catch {
    // Audio is decoration; never let it break an interaction.
  }
}

/** Short bright "tick" — when tapping a coin */
export function playCoinTap(): void {
  playTone(880, 120, 'sine', 0.35);
}

/**
 * Satisfying "clink" — when a star lands in the jar. `step` is how many have
 * already landed in the current run; each one rings a little higher.
 */
export function playCoinDrop(step: number = 0): void {
  const pitch = 1 + Math.min(step, 6) * 0.07;
  playTone(1200 * pitch, 150, 'sine', 0.3);
  playTone(800 * pitch, 180, 'triangle', 0.25, 0.015);
}

/** Subtle "whoosh" during coin flight — filtered noise */
export function playCoinArc(): void {
  if (!enabled) return;
  const ac = getCtx();
  if (!ac) return;

  try {
    if (!noiseBuffer) {
      const length = Math.floor(ac.sampleRate * 0.2);
      noiseBuffer = ac.createBuffer(1, length, ac.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.3;
      }
    }

    const source = ac.createBufferSource();
    source.buffer = noiseBuffer;

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, ac.currentTime);
    filter.frequency.linearRampToValueAtTime(2000, ac.currentTime + 0.15);
    filter.Q.value = 2;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.18, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.25);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    source.start();
  } catch {
    // See playTone.
  }
}

/** Cheerful ascending chime — task completion / reward redemption */
export function playSuccess(): void {
  // C5, E5, G5 — major chord ascending
  playTone(523, 160, 'sine', 0.3, 0);
  playTone(659, 160, 'sine', 0.3, 0.12);
  playTone(784, 220, 'sine', 0.35, 0.24);
}

/** Soft "pop" — switching kids */
export function playKidSwitch(): void {
  playTone(600, 80, 'sine', 0.25);
}

/** Low dull "tock" — when tapping a sad coin */
export function playSadTap(): void {
  playTone(330, 130, 'triangle', 0.3);
}

/** Soft falling "bloop" — stars taken out of the jar */
export function playStarsRemoved(): void {
  playTone(520, 110, 'sine', 0.25);
  playTone(390, 160, 'sine', 0.25, 0.09);
}

/** Gentle low double-tone — not enough stars / something went wrong */
export function playError(): void {
  playTone(300, 140, 'sine', 0.3);
  playTone(240, 200, 'sine', 0.3, 0.12);
}
