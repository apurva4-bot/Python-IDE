// Cat noises made from scratch with Web Audio, so there are no sound files to download.
export type CatSound = 'meow' | 'hiss';
const KEY = 'pyde:sound';
let context: AudioContext | null = null;

export const soundOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export const setSoundOn = (on: boolean) => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage unavailable */ } };

/** Call from a click: browsers only allow sound after one. */
export function wakeSound(): void {
  if (!soundOn()) return;
  try { context ??= new AudioContext(); void context.resume(); } catch { /* no audio here */ }
}

const glide = (param: AudioParam, start: number, points: [number, number][]) =>
  points.forEach(([at, value], i) => i ? param.linearRampToValueAtTime(value, start + at) : param.setValueAtTime(value, start + at));

function addMeow(ctx: BaseAudioContext, out: AudioNode, t: number) {
  const length = 0.85;
  const voice = ctx.createOscillator();
  voice.type = 'sawtooth';
  glide(voice.frequency, t, [[0, 430], [0.14, 640], [0.34, 700], [0.6, 560], [length, 360]]);
  const wobble = ctx.createOscillator();
  const wobbleDepth = ctx.createGain();
  wobble.frequency.value = 7;
  wobbleDepth.gain.value = 9;
  wobble.connect(wobbleDepth).connect(voice.frequency);
  const loud = ctx.createGain();
  glide(loud.gain, t, [[0, 0], [0.07, 0.35], [0.28, 0.9], [0.55, 0.6], [length, 0]]);
  // The mouth: closed "m", wide "ee-ow", closing again.
  const mouth: [number, number, [number, number][]][] = [
    [1.1, 5, [[0, 450], [0.16, 750], [0.36, 1250], [0.6, 950], [length, 520]]],
    [0.8, 8, [[0, 1100], [0.16, 2500], [0.36, 2000], [0.6, 1400], [length, 950]]],
    [0.25, 9, [[0, 3000], [0.36, 3700], [length, 3000]]],
  ];
  for (const [level, q, path] of mouth) {
    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.Q.value = q;
    glide(formant.frequency, t, path);
    const gain = ctx.createGain();
    gain.gain.value = level;
    voice.connect(formant).connect(gain).connect(loud);
  }
  loud.connect(out);
  [voice, wobble].forEach(node => { node.start(t); node.stop(t + length); });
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

export function scheduleCat(ctx: BaseAudioContext, sound: CatSound, at: number): void {
  const volume = ctx.createGain();
  volume.gain.value = sound === 'meow' ? 0.7 : 0.35;
  volume.connect(ctx.destination);
  (sound === 'meow' ? addMeow : addHiss)(ctx, volume, at);
}

export function playCat(sound: CatSound): void {
  if (!soundOn()) return;
  wakeSound();
  if (context) scheduleCat(context, sound, context.currentTime + 0.02);
}
