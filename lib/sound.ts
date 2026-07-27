"use client";

/**
 * Notification sound system.
 *
 * Uses the Web Audio API to synthesize short, pleasant tones rather than
 * shipping audio files — keeps the bundle tiny and every sound perfectly
 * consistent. Each sound is a small sequence of sine/triangle notes with a
 * soft attack/decay envelope so nothing feels harsh.
 *
 * Autoplay safety: `AudioContext` is created lazily on the first call, and
 * `unlock()` must be invoked from within a real user gesture (a tap/click)
 * before any sound will audibly play in most browsers. Components should
 * call `soundEngine.unlock()` in the handler for the first interactive
 * element the user touches (e.g. "Enter restaurant" or the dashboard's
 * "Enable sound" toggle).
 */

export type SoundName =
  | "newOrder"
  | "orderAccepted"
  | "orderReady"
  | "paymentConfirmed"
  | "alert"
  | "addToCart";

type Note = { freq: number; start: number; duration: number; gain?: number; type?: OscillatorType };

const SOUND_RECIPES: Record<SoundName, Note[]> = {
  // Two-note friendly "ding-dong" rising into the kitchen — announces a new order.
  newOrder: [
    { freq: 587.33, start: 0, duration: 0.14, type: "sine" },
    { freq: 880, start: 0.12, duration: 0.22, type: "sine" },
  ],
  // A quick confident chime — order accepted by the kitchen.
  orderAccepted: [{ freq: 784, start: 0, duration: 0.18, type: "triangle" }],
  // Bright three-note ascend — order's ready to go out.
  orderReady: [
    { freq: 659.25, start: 0, duration: 0.1, type: "sine" },
    { freq: 783.99, start: 0.09, duration: 0.1, type: "sine" },
    { freq: 987.77, start: 0.18, duration: 0.2, type: "sine" },
  ],
  // Soft resolving pair — payment confirmed.
  paymentConfirmed: [
    { freq: 523.25, start: 0, duration: 0.12, type: "sine" },
    { freq: 659.25, start: 0.1, duration: 0.24, type: "sine" },
  ],
  // Attention-getting but not alarming — important system alert.
  alert: [
    { freq: 440, start: 0, duration: 0.1, type: "square", gain: 0.12 },
    { freq: 440, start: 0.16, duration: 0.1, type: "square", gain: 0.12 },
  ],
  // Tiny click-pop — item added to cart.
  addToCart: [{ freq: 900, start: 0, duration: 0.06, gain: 0.08, type: "sine" }],
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  enabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    return this.ctx;
  }

  /** Call from inside a real click/tap handler to satisfy autoplay policies. */
  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    this.unlocked = true;
  }

  setEnabled(value: boolean) {
    this.enabled = value;
  }

  play(name: SoundName) {
    if (!this.enabled || !this.unlocked) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const recipe = SOUND_RECIPES[name];
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);

    for (const note of recipe) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = note.type ?? "sine";
      osc.frequency.value = note.freq;

      const startTime = ctx.currentTime + note.start;
      const peak = note.gain ?? 0.18;

      // Soft attack / decay envelope so nothing clicks or feels harsh.
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(peak, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + note.duration);

      osc.connect(gain);
      gain.connect(master);
      osc.start(startTime);
      osc.stop(startTime + note.duration + 0.02);
    }
  }
}

export const soundEngine = new SoundEngine();
