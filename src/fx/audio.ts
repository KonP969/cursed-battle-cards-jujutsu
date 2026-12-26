// Tiny WebAudio synth: no audio files, nothing fetched. Created lazily on first user gesture.
type Sfx = "hit" | "heavy" | "guard" | "focus" | "domain" | "blackFlash" | "ko" | "tap" | "boon" | "dodge";

let ctx: AudioContext | null = null;
let enabled = true;

export const setSoundEnabled = (on: boolean) => { enabled = on; };

function ac(): AudioContext | null {
  if (!enabled || typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(c: AudioContext, type: OscillatorType, f0: number, f1: number, dur: number, gain: number, delay = 0) {
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(c: AudioContext, dur: number, gain: number, freq: number, delay = 0) {
  const t = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(c.destination);
  src.start(t);
}

export function play(sfx: Sfx) {
  const c = ac();
  if (!c) return;
  switch (sfx) {
    case "tap": tone(c, "triangle", 660, 520, 0.06, 0.05); break;
    case "hit": noise(c, 0.12, 0.5, 1400); tone(c, "sine", 140, 60, 0.14, 0.35); break;
    case "heavy": noise(c, 0.22, 0.6, 900); tone(c, "sawtooth", 110, 40, 0.3, 0.25); break;
    case "guard": tone(c, "square", 880, 860, 0.09, 0.06); tone(c, "triangle", 1320, 1200, 0.18, 0.05, 0.02); break;
    case "focus": tone(c, "sine", 220, 660, 0.45, 0.12); break;
    case "dodge": noise(c, 0.18, 0.18, 3000); break;
    case "boon": [523, 659, 784].forEach((f, i) => tone(c, "triangle", f, f, 0.3, 0.07, i * 0.07)); break;
    case "blackFlash":
      noise(c, 0.08, 0.9, 2400); tone(c, "sawtooth", 60, 30, 0.5, 0.4); tone(c, "square", 1800, 200, 0.2, 0.08, 0.04); break;
    case "domain":
      tone(c, "sawtooth", 55, 52, 1.6, 0.18); tone(c, "sine", 110, 104, 1.6, 0.12); tone(c, "triangle", 165, 330, 1.2, 0.05, 0.3); break;
    case "ko": tone(c, "sawtooth", 300, 40, 0.9, 0.2); noise(c, 0.5, 0.3, 500); break;
  }
}
