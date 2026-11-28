import {
  sounds,
  feedback,
  spriteSlice,
  SPRITE_PRESS_DURATION,
  SPRITE_RELEASE_DURATION,
  type Feedback,
  type SoundName,
  type SoundVariant,
} from "./catalog.js";

export type PlayOptions = {
  /** Whether to play the press (down) or release (up) sample. Defaults to "press". */
  variant?: SoundVariant;
  /** Play a specific 0-based sample instead of a random one (wraps around). */
  sampleIndex?: number;
  /** Per-play volume multiplier (0 to 1). Multiplies the master volume. */
  volume?: number;
  /** Playback rate multiplier (1 is normal speed). */
  playbackRate?: number;
};

export type WireUpOptions = {
  /** Per-play volume multiplier (0 to 1). */
  volume?: number;
  /** Randomize pitch on each press/release: a number n picks in [1-n, 1+n], or pass [min, max]. */
  pitchVariation?: number | [number, number];
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;
let volume = 0.55;
let customBaseUrl: string | null = null;

const bufferCache = new Map<string, Promise<AudioBuffer | null>>();
const lastSampleIndex = new Map<string, number>();

function defaultBaseUrl(): string {
  try {
    return new URL("../assets/", import.meta.url).href;
  } catch {
    return "./assets/";
  }
}

/** Override where `.mp3` sprite files are loaded from (e.g. "/sounds/"). */
export function setBaseUrl(url: string | null) {
  customBaseUrl = url ? (url.endsWith("/") ? url : `${url}/`) : null;
}

/** The current base URL used to load `.mp3` sprite files. */
export function getBaseUrl(): string {
  return customBaseUrl ?? defaultBaseUrl();
}

/** Build the URL for a sound's `.mp3` sprite file. */
export function resolveSoundUrl(name: SoundName): string {
  return `${getBaseUrl()}${name}.mp3`;
}

function context(): AudioContext | null {
  if (ctx?.state === "closed") {
    ctx = null;
    bufferCache.clear();
  }
  if (!ctx) {
    const Ctor = globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor({ latencyHint: "interactive" });
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
  }
  if (ctx.state !== "running") ctx.resume().catch(() => {});
  return ctx;
}

function loadBuffer(c: AudioContext, name: SoundName): Promise<AudioBuffer | null> {
  const url = resolveSoundUrl(name);
  let pending = bufferCache.get(url);
  if (!pending) {
    pending = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((data) => (data ? c.decodeAudioData(data) : null))
      .catch(() => null);
    bufferCache.set(url, pending);
  }
  return pending;
}

function pickIndex(name: SoundName, variant: SoundVariant, explicit?: number): number {
  const count = sounds[name].samples;
  if (typeof explicit === "number") return explicit;
  if (count <= 1) return 0;
  const key = `${name}:${variant}`;
  const prev = lastSampleIndex.get(key);
  let next = Math.floor(Math.random() * count);
  if (next === prev) next = (next + 1 + Math.floor(Math.random() * (count - 1))) % count;
  lastSampleIndex.set(key, next);
  return next;
}

/** Start fetching and decoding a sound sprite so the first press has no network latency. */
export function preload(name: SoundName) {
  if (!(name in sounds)) return;
  const c = context();
  if (c) void loadBuffer(c, name);
}

/** Length of a sound variant in seconds. */
export function duration(_name: SoundName, variant: SoundVariant = "press"): number {
  return variant === "press" ? SPRITE_PRESS_DURATION : SPRITE_RELEASE_DURATION;
}

/** Play a recorded sound now. Call from a user gesture the first time, so the browser lets audio start. */
export function play(name: SoundName, options: PlayOptions = {}) {
  if (!enabled || !(name in sounds)) return;
  const c = context();
  const out = master;
  if (!c || !out) return;

  const variant = options.variant ?? "press";
  const idx = pickIndex(name, variant, options.sampleIndex);
  const { offset, duration: sliceDuration } = spriteSlice(name, variant, idx);

  void loadBuffer(c, name).then((buffer) => {
    if (!buffer || !enabled || c.state === "closed") return;
    const source = c.createBufferSource();
    source.buffer = buffer;
    if (typeof options.playbackRate === "number" && options.playbackRate > 0) {
      source.playbackRate.value = options.playbackRate;
    }
    if (typeof options.volume === "number") {
      const gain = c.createGain();
      gain.gain.value = Math.max(0, Math.min(1, options.volume));
      source.connect(gain).connect(out);
    } else {
      source.connect(out);
    }
    source.start(0, offset, sliceDuration);
  });
}

/** Play the press (down) variant of a sound. */
export function press(name: SoundName, options?: Omit<PlayOptions, "variant">) {
  play(name, { ...options, variant: "press" });
}

/** Play the release (up) variant of a sound. */
export function release(name: SoundName, options?: Omit<PlayOptions, "variant">) {
  play(name, { ...options, variant: "release" });
}

function pitchToRate(variation: WireUpOptions["pitchVariation"]): number | undefined {
  if (variation == null) return undefined;
  const [min, max] = Array.isArray(variation) ? variation : [1 - variation, 1 + variation];
  return min + Math.random() * (max - min);
}

/** Wire press/release sounds onto an element and return a cleanup function. */
export function wireUp(element: HTMLElement, name: SoundName, options: WireUpOptions = {}): () => void {
  preload(name);
  const pending = new Set<() => void>();

  const onDown = () => {
    press(name, { volume: options.volume, playbackRate: pitchToRate(options.pitchVariation) });
    const onUp = () => {
      pending.delete(onUp);
      release(name, { volume: options.volume, playbackRate: pitchToRate(options.pitchVariation) });
    };
    pending.add(onUp);
    window.addEventListener("pointerup", onUp, { once: true });
  };

  element.addEventListener("pointerdown", onDown);
  return () => {
    element.removeEventListener("pointerdown", onDown);
    for (const handler of pending) window.removeEventListener("pointerup", handler);
    pending.clear();
  };
}

/** Play the sound for a haptic, and vibrate where the device supports it. */
export function haptic(kind: Feedback) {
  play(feedback[kind].sound);
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(feedback[kind].vibrate);
  }
}

export function setEnabled(on: boolean) {
  enabled = on;
}

export function isEnabled(): boolean {
  return enabled;
}

/** Master volume of every sound, from 0 to 1. The default is 0.55. */
export function setVolume(value: number) {
  volume = Math.max(0, Math.min(1, value));
  if (master) master.gain.value = volume;
}

export function getVolume(): number {
  return volume;
}
