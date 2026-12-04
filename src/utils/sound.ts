import lohriSongUrl from "../assets/lohri-song.mp3";

let audioCtx: AudioContext | null = null;
let bgAudio: HTMLAudioElement | null = null;
let bgConnected = false;
let dholNoiseBuf: AudioBuffer | null = null;
let dholBus: GainNode | null = null;
let soundEnabled = true;

function getBgAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!bgAudio) {
    bgAudio = new Audio(lohriSongUrl);
    bgAudio.loop = true;
    bgAudio.preload = "auto";
    bgAudio.volume = 0.95;
  }
  return bgAudio;
}

function getContext(force = false): AudioContext | null {
  if ((!force && !soundEnabled) || typeof window === "undefined") return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/** Boosts dhol bass & stick crack inside the background Lohri track. */
function ensureBgDholChain(audio: HTMLAudioElement) {
  if (bgConnected) return;
  const ctx = getContext(true);
  if (!ctx) return;
  try {
    const src = ctx.createMediaElementSource(audio);
    const daggaLow = ctx.createBiquadFilter();
    daggaLow.type = "lowshelf";
    daggaLow.frequency.value = 90;
    daggaLow.gain.value = 7;

    const skinBody = ctx.createBiquadFilter();
    skinBody.type = "peaking";
    skinBody.frequency.value = 210;
    skinBody.Q.value = 1.1;
    skinBody.gain.value = 4;

    const tilliSnap = ctx.createBiquadFilter();
    tilliSnap.type = "peaking";
    tilliSnap.frequency.value = 2400;
    tilliSnap.Q.value = 1.2;
    tilliSnap.gain.value = 3.2;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 14;
    comp.ratio.value = 4.5;
    comp.attack.value = 0.004;
    comp.release.value = 0.16;

    src.connect(daggaLow).connect(skinBody).connect(tilliSnap).connect(comp).connect(ctx.destination);
    bgConnected = true;
  } catch {
    /* keep default HTMLAudioElement output if routing is unavailable */
  }
}

export function subscribeSongState(onChange: (playing: boolean) => void) {
  const audio = getBgAudio();
  if (!audio) return () => {};
  const sync = () => onChange(!audio.paused);
  audio.addEventListener("play", sync);
  audio.addEventListener("pause", sync);
  audio.addEventListener("ended", sync);
  sync();
  return () => {
    audio.removeEventListener("play", sync);
    audio.removeEventListener("pause", sync);
    audio.removeEventListener("ended", sync);
  };
}

export function startBackgroundSong() {
  if (!soundEnabled) return;
  const audio = getBgAudio();
  if (!audio) return;
  ensureBgDholChain(audio);
  if (audio.paused) {
    void audio.play().catch(() => {
      /* browser requires user gesture before playback */
    });
  }
}

export function pauseBackgroundSong() {
  if (bgAudio && !bgAudio.paused) {
    bgAudio.pause();
  }
}

export function pauseAudioForHiddenTab() {
  pauseBackgroundSong();
  if (audioCtx && audioCtx.state === "running") {
    void audioCtx.suspend().catch(() => {});
  }
}

export function stopBackgroundSong() {
  if (bgAudio) {
    if (!bgAudio.paused) {
      bgAudio.pause();
    }
    bgAudio.currentTime = 0;
  }
  if (audioCtx && audioCtx.state === "running") {
    void audioCtx.suspend().catch(() => {});
  }
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
  if (!enabled) {
    pauseBackgroundSong();
  }
}

export function isSoundEnabled() {
  return soundEnabled;
}

function getDholBus(ctx: AudioContext): { dest: AudioNode; noise: AudioBuffer } {
  if (!dholNoiseBuf || dholNoiseBuf.sampleRate !== ctx.sampleRate) {
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp((-i / len) * 4.5);
    }
    dholNoiseBuf = buf;
  }
  if (!dholBus || dholBus.context !== ctx) {
    const shaper = ctx.createWaveShaper();
    const samples = 256;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + 12) * x * 20 * (Math.PI / 180)) / (Math.PI + 12 * Math.abs(x));
    }
    shaper.curve = curve;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.knee.value = 10;
    comp.ratio.value = 6;
    comp.attack.value = 0.002;
    comp.release.value = 0.14;

    const out = ctx.createGain();
    out.gain.value = 1.0;

    shaper.connect(comp).connect(out).connect(ctx.destination);
    dholBus = ctx.createGain();
    dholBus.gain.value = 1.15;
    dholBus.connect(shaper);
  }
  return { dest: dholBus, noise: dholNoiseBuf };
}

function scheduleDholStrike(
  ctx: AudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  kind: "dagga" | "tilli" | "both",
  accent: number,
) {
  if (kind === "dagga" || kind === "both") {
    // Deep goatskin Dagga sub-thump + warm wooden body
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(148, when);
    sub.frequency.exponentialRampToValueAtTime(64, when + 0.065);
    sub.frequency.exponentialRampToValueAtTime(44, when + 0.3);
    subGain.gain.setValueAtTime(0.95 * accent, when);
    subGain.gain.exponentialRampToValueAtTime(0.001, when + 0.34);
    sub.connect(subGain).connect(dest);
    sub.start(when);
    sub.stop(when + 0.35);

    const overtone = ctx.createOscillator();
    const overGain = ctx.createGain();
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(220, when);
    overtone.frequency.exponentialRampToValueAtTime(98, when + 0.12);
    overGain.gain.setValueAtTime(0.45 * accent, when);
    overGain.gain.exponentialRampToValueAtTime(0.001, when + 0.15);
    overtone.connect(overGain).connect(dest);
    overtone.start(when);
    overtone.stop(when + 0.16);

    const thud = ctx.createBufferSource();
    thud.buffer = noiseBuf;
    const thudFilter = ctx.createBiquadFilter();
    thudFilter.type = "lowpass";
    thudFilter.frequency.value = 520;
    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.5 * accent, when);
    thudGain.gain.exponentialRampToValueAtTime(0.001, when + 0.065);
    thud.connect(thudFilter).connect(thudGain).connect(dest);
    thud.start(when);
    thud.stop(when + 0.07);
  }

  if (kind === "tilli" || kind === "both") {
    // Crisp high-pitched Tilli rim + bamboo stick chhanti transient
    const rim = ctx.createOscillator();
    const rimGain = ctx.createGain();
    rim.type = "triangle";
    rim.frequency.setValueAtTime(510, when);
    rim.frequency.exponentialRampToValueAtTime(260, when + 0.09);
    rimGain.gain.setValueAtTime(0.55 * accent, when);
    rimGain.gain.exponentialRampToValueAtTime(0.001, when + 0.13);
    rim.connect(rimGain).connect(dest);
    rim.start(when);
    rim.stop(when + 0.14);

    const ring = ctx.createOscillator();
    const ringGain = ctx.createGain();
    ring.type = "sine";
    ring.frequency.setValueAtTime(790, when);
    ring.frequency.exponentialRampToValueAtTime(420, when + 0.08);
    ringGain.gain.setValueAtTime(0.28 * accent, when);
    ringGain.gain.exponentialRampToValueAtTime(0.001, when + 0.11);
    ring.connect(ringGain).connect(dest);
    ring.start(when);
    ring.stop(when + 0.12);

    const snap = ctx.createBufferSource();
    snap.buffer = noiseBuf;
    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = "bandpass";
    snapFilter.frequency.value = 1950;
    snapFilter.Q.value = 1.6;
    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.62 * accent, when);
    snapGain.gain.exponentialRampToValueAtTime(0.001, when + 0.05);
    snap.connect(snapFilter).connect(snapGain).connect(dest);
    snap.start(when);
    snap.stop(when + 0.055);
  }
}

/** Loud, realistic two-headed Punjabi dhol bhangra strike phrase — works even when the song is muted. */
export function playDholBeat() {
  const ctx = getContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const { dest, noise } = getDholBus(ctx);

  // Lively "Dha · ta · Dha · Dha-na!" Punjabi dhol chaal across 0.45s
  scheduleDholStrike(ctx, dest, noise, now, "both", 1.0);
  scheduleDholStrike(ctx, dest, noise, now + 0.14, "tilli", 0.72);
  scheduleDholStrike(ctx, dest, noise, now + 0.24, "dagga", 0.92);
  scheduleDholStrike(ctx, dest, noise, now + 0.36, "both", 1.08);
}

/** Warm festive arpeggio chime for RSVP confirmation. */
export function playFestiveChime() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const t = now + i * 0.065;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.42);
  });
}

/** Gentle pop for toggles and chips. */
export function playSoftPop() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.07);
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

/** Warm whoosh + crackle when popcorn or peanuts are offered to the Lohri fire. */
export function playFireWhoosh() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const bufferSize = Math.floor(ctx.sampleRate * 0.48);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(280, now);
  filter.frequency.exponentialRampToValueAtTime(920, now + 0.2);
  filter.frequency.exponentialRampToValueAtTime(340, now + 0.46);
  filter.Q.value = 1.1;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.48);
}
