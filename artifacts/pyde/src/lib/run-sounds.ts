// Run sounds made from scratch with Web Audio, so there are no sound files to download.
// They play only when a cell run ends: a happy sound when it worked, a soft "uh-oh" when it failed.
// Every theme has its own pair. In each pair the good sound rises and the error falls, so they are easy to tell apart.
export type RunSound = 'chime' | 'oops';
export type SoundTheme = 'autumn' | 'autumn-light' | 'blossom' | 'midnight';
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

type Note = {
  at: number; pitch: number; level: number; fade: number;
  wave?: OscillatorType; attack?: number; bendTo?: number;
  /** Extra partials as [pitch ratio, level, fade]: they give each theme its own colour. */
  overtones?: [number, number, number][];
};

/** One note: a main tone plus overtones, each rising quickly and fading away. */
function addNote(ctx: BaseAudioContext, out: AudioNode, t: number, note: Note) {
  const start = t + note.at;
  const parts: [number, number, number][] = [[1, note.level, note.fade], ...(note.overtones ?? []).map(([ratio, level, fade]) => [ratio, note.level * level, fade] as [number, number, number])];
  for (const [ratio, level, fade] of parts) {
    const tone = ctx.createOscillator();
    tone.type = ratio === 1 ? note.wave ?? 'sine' : 'sine';
    tone.frequency.setValueAtTime(note.pitch * ratio, start);
    if (note.bendTo) tone.frequency.linearRampToValueAtTime(note.bendTo * ratio, start + fade * 0.7);
    const loud = ctx.createGain();
    loud.gain.setValueAtTime(0, start);
    loud.gain.linearRampToValueAtTime(level, start + (note.attack ?? 0.02));
    loud.gain.exponentialRampToValueAtTime(0.001, start + fade);
    tone.connect(loud).connect(out);
    tone.start(start);
    tone.stop(start + fade + 0.02);
  }
}

type Voice = { notes: Note[]; volume: number; lowpass?: number; echo?: { delay: number; feedback: number } };

const VOICES: Record<SoundTheme, Record<RunSound, Voice>> = {
  // Autumn dark: two round sine notes up; two soft triangle notes down that droop at the end.
  autumn: {
    chime: { volume: 0.13, notes: [{ at: 0, pitch: 523.25, level: 0.7, fade: 0.45, attack: 0.03 }, { at: 0.11, pitch: 783.99, level: 0.55, fade: 0.45, attack: 0.03 }] },
    oops: { volume: 0.14, lowpass: 1100, notes: [
      { at: 0, pitch: 392, bendTo: 392, level: 0.7, fade: 0.5, wave: 'triangle', attack: 0.025 },
      { at: 0.17, pitch: 329.63, bendTo: 300, level: 0.6, fade: 0.5, wave: 'triangle', attack: 0.025 },
    ] },
  },
  // Autumn light: wooden marimba taps. Two quick taps up; two low knocks down.
  'autumn-light': {
    chime: { volume: 0.105, notes: [
      { at: 0, pitch: 587.33, level: 0.7, fade: 0.38, attack: 0.006, overtones: [[4, 0.22, 0.07], [10, 0.05, 0.025]] },
      { at: 0.09, pitch: 880, level: 0.6, fade: 0.42, attack: 0.006, overtones: [[4, 0.2, 0.07], [10, 0.05, 0.025]] },
    ] },
    oops: { volume: 0.106, lowpass: 950, notes: [
      { at: 0, pitch: 220, level: 0.75, fade: 0.42, attack: 0.008, overtones: [[3, 0.25, 0.08]] },
      { at: 0.16, pitch: 174.61, level: 0.7, fade: 0.5, attack: 0.008, overtones: [[3, 0.25, 0.08]] },
    ] },
  },
  // Blossom (pink): small glass bells. Three bright notes up; two notes falling, like a drop of water.
  blossom: {
    chime: { volume: 0.095, notes: [
      { at: 0, pitch: 659.25, level: 0.6, fade: 0.7, attack: 0.008, overtones: [[2.76, 0.18, 0.22]] },
      { at: 0.07, pitch: 830.61, level: 0.55, fade: 0.7, attack: 0.008, overtones: [[2.76, 0.16, 0.22]] },
      { at: 0.14, pitch: 987.77, level: 0.5, fade: 0.8, attack: 0.008, overtones: [[2.76, 0.14, 0.22]] },
    ] },
    oops: { volume: 0.12, lowpass: 1600, notes: [
      { at: 0, pitch: 493.88, level: 0.65, fade: 0.5, attack: 0.012, overtones: [[2.76, 0.1, 0.15]] },
      { at: 0.15, pitch: 392, bendTo: 370, level: 0.6, fade: 0.6, attack: 0.012, overtones: [[2.76, 0.08, 0.15]] },
    ] },
  },
  // Midnight: a music box with a soft echo. A little rising arpeggio; a low, sleepy "hmm-mm" going down.
  midnight: {
    chime: { volume: 0.148, echo: { delay: 0.17, feedback: 0.3 }, notes: [
      { at: 0, pitch: 880, level: 0.55, fade: 0.5, wave: 'triangle', attack: 0.004, overtones: [[3, 0.08, 0.1]] },
      { at: 0.08, pitch: 1108.73, level: 0.5, fade: 0.5, wave: 'triangle', attack: 0.004, overtones: [[3, 0.07, 0.1]] },
      { at: 0.16, pitch: 1318.51, level: 0.45, fade: 0.6, wave: 'triangle', attack: 0.004, overtones: [[3, 0.06, 0.1]] },
    ] },
    oops: { volume: 0.113, lowpass: 800, echo: { delay: 0.2, feedback: 0.22 }, notes: [
      { at: 0, pitch: 293.66, level: 0.65, fade: 0.45, attack: 0.04 },
      { at: 0.2, pitch: 220, bendTo: 207.65, level: 0.6, fade: 0.6, attack: 0.04 },
    ] },
  },
};

const isSoundTheme = (name: string | null | undefined): name is SoundTheme => !!name && name in VOICES;

/** The theme on screen, read from the app shell. */
function themeOnScreen(): SoundTheme {
  const name = typeof document === 'undefined' ? null : document.querySelector('.pyde-shell')?.getAttribute('data-theme');
  return isSoundTheme(name) ? name : 'autumn';
}

export function scheduleSound(ctx: BaseAudioContext, sound: RunSound, at: number, theme: SoundTheme = 'autumn'): void {
  const voice = VOICES[theme][sound];
  const volume = ctx.createGain();
  volume.gain.value = voice.volume;
  volume.connect(ctx.destination);
  let input: AudioNode = volume;
  if (voice.lowpass) {
    const soften = ctx.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = voice.lowpass;
    soften.connect(volume);
    input = soften;
  }
  if (voice.echo) {
    // A quiet echo that repeats a few times, each softer and a little duller.
    const delay = ctx.createDelay(1);
    delay.delayTime.value = voice.echo.delay;
    const back = ctx.createGain();
    back.gain.value = voice.echo.feedback;
    const dull = ctx.createBiquadFilter();
    dull.type = 'lowpass';
    dull.frequency.value = 2400;
    const dry = input;
    const send = ctx.createGain();
    send.connect(dry);
    send.connect(delay);
    delay.connect(dull).connect(back).connect(delay);
    back.connect(dry);
    input = send;
  }
  for (const note of voice.notes) addNote(ctx, input, at, note);
}

export function playSound(sound: RunSound, theme: SoundTheme = themeOnScreen()): void {
  if (!soundOn()) return;
  wakeSound();
  if (context) scheduleSound(context, sound, context.currentTime + 0.02, theme);
}
