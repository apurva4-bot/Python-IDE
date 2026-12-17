// Run sounds made from scratch with Web Audio, so there are no sound files to download.
// They play only when a cell run ends: a chime when it worked, a soft "uh-oh" when it failed.
export type RunSound = 'chime' | 'oops';
const KEY = 'pyde:sound';
let context: AudioContext | null = null;

export const soundOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
/** Turning it off also cuts a sound that is still playing. */
export const setSoundOn = (on: boolean) => { if (!on) { void context?.close(); context = null; } try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage unavailable */ } };

/** Call from a click: browsers only allow sound after one. */
export function wakeSound(): void {
  if (!soundOn()) return;
  try { context ??= new AudioContext(); void context.resume(); } catch { /* no audio here */ }
}

const glide = (param: AudioParam, start: number, points: [number, number][]) =>
  points.forEach(([at, value], i) => i ? param.linearRampToValueAtTime(value, start + at) : param.setValueAtTime(value, start + at));

/** Two quiet rounded notes, the second a little higher, that fade out: "that worked". */
function addChime(ctx: BaseAudioContext, out: AudioNode, t: number) {
  for (const [delay, pitch, level] of [[0, 523.25, 0.7], [0.11, 783.99, 0.55]]) {
    const note = ctx.createOscillator();
    note.type = 'sine';
    note.frequency.value = pitch;
    const loud = ctx.createGain();
    loud.gain.setValueAtTime(0, t + delay);
    loud.gain.linearRampToValueAtTime(level, t + delay + 0.03);
    loud.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.45);
    note.connect(loud).connect(out);
    note.start(t + delay);
    note.stop(t + delay + 0.46);
  }
}

/**
 * Two soft, low notes that fall, the second drooping a little: a gentle "uh-oh".
 * It is as quiet as the chime but goes down where the chime goes up, so the two are easy to tell apart.
 */
function addOops(ctx: BaseAudioContext, out: AudioNode, t: number) {
  const soften = ctx.createBiquadFilter();
  soften.type = 'lowpass';
  soften.frequency.value = 1100;
  soften.connect(out);
  for (const [delay, pitch, droop, level] of [[0, 392, 392, 0.7], [0.17, 329.63, 300, 0.6]]) {
    const note = ctx.createOscillator();
    note.type = 'triangle';
    glide(note.frequency, t + delay, [[0, pitch], [0.32, droop]]);
    const loud = ctx.createGain();
    loud.gain.setValueAtTime(0, t + delay);
    loud.gain.linearRampToValueAtTime(level, t + delay + 0.025);
    loud.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.5);
    note.connect(loud).connect(soften);
    note.start(t + delay);
    note.stop(t + delay + 0.52);
  }
}

export function scheduleSound(ctx: BaseAudioContext, sound: RunSound, at: number): void {
  const volume = ctx.createGain();
  volume.gain.value = sound === 'chime' ? 0.13 : 0.14;
  volume.connect(ctx.destination);
  (sound === 'chime' ? addChime : addOops)(ctx, volume, at);
}

export function playSound(sound: RunSound): void {
  if (!soundOn()) return;
  wakeSound();
  if (context) scheduleSound(context, sound, context.currentTime + 0.02);
}
