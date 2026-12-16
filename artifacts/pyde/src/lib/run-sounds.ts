// Run sounds made from scratch with Web Audio, so there are no sound files to download.
export type RunSound = 'chime' | 'hiss';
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
    loud.gain.linearRampToValueAtTime(level, t + delay + 0.015);
    loud.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.45);
    note.connect(loud).connect(out);
    note.start(t + delay);
    note.stop(t + delay + 0.46);
  }
}

function addHiss(ctx: BaseAudioContext, out: AudioNode, t: number) {
  const length = 0.7;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const air = ctx.createBufferSource();
  air.buffer = buffer;
  const teeth = ctx.createBiquadFilter();
  teeth.type = 'bandpass';
  teeth.Q.value = 0.9;
  glide(teeth.frequency, t, [[0, 2600], [0.12, 5200], [length, 3800]]);
  const airLoud = ctx.createGain();
  glide(airLoud.gain, t, [[0, 0], [0.04, 0.7], [0.3, 0.45], [length, 0]]);
  air.connect(teeth).connect(airLoud).connect(out);
  const growl = ctx.createOscillator();
  growl.type = 'sawtooth';
  glide(growl.frequency, t, [[0, 190], [0.15, 230], [length, 120]]);
  const throat = ctx.createBiquadFilter();
  throat.type = 'lowpass';
  throat.frequency.value = 900;
  const growlLoud = ctx.createGain();
  glide(growlLoud.gain, t, [[0, 0], [0.08, 0.28], [length, 0]]);
  growl.connect(throat).connect(growlLoud).connect(out);
  air.start(t);
  growl.start(t);
  growl.stop(t + length);
}

export function scheduleSound(ctx: BaseAudioContext, sound: RunSound, at: number): void {
  const volume = ctx.createGain();
  volume.gain.value = sound === 'chime' ? 0.22 : 0.35;
  volume.connect(ctx.destination);
  (sound === 'chime' ? addChime : addHiss)(ctx, volume, at);
}

export function playSound(sound: RunSound): void {
  if (!soundOn()) return;
  wakeSound();
  if (context) scheduleSound(context, sound, context.currentTime + 0.02);
}
