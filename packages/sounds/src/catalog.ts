// Every sound is a multi-sampled recording from Josh W. Comeau's Button Sounds
// (https://buttons.joshwcomeau.com, MIT License).
//
// Each MP3 sprite contains 4 to 8 recorded press/release pairs laid out on a
// shared 1-second grid:
//   - press (down) sample i: starts at (i + 1) * 1.0s, duration 0.19s
//   - release (up) sample i: starts at (i + 1) * 1.0s + 0.2s, duration 0.79s

export type SoundVariant = "press" | "release";

export type SoundGroup = "keyboard" | "mouse" | "gamepad" | "toggle" | "misc";

export type Sound = {
  group: SoundGroup;
  title: string;
  description: string;
  /** Number of recorded press/release pairs in this sprite. */
  samples: number;
};

export const SPRITE_PRESS_OFFSET = 0;
export const SPRITE_PRESS_DURATION = 0.19;
export const SPRITE_RELEASE_OFFSET = 0.2;
export const SPRITE_RELEASE_DURATION = 0.79;

export const sounds = {
  "hi75-soft": {
    group: "keyboard",
    title: "EPOMAKER x LEOBOG Hi75 (gentle)",
    description: "Thocky mechanical keyboard key pressed gently.",
    samples: 7,
  },
  "hi75-medium": {
    group: "keyboard",
    title: "EPOMAKER x LEOBOG Hi75 (medium)",
    description: "Thocky mechanical keyboard key with a medium press.",
    samples: 8,
  },
  "hi75-hard": {
    group: "keyboard",
    title: "EPOMAKER x LEOBOG Hi75 (hard)",
    description: "Thocky mechanical keyboard key struck firmly.",
    samples: 6,
  },
  "hi75-space": {
    group: "keyboard",
    title: "EPOMAKER x LEOBOG Hi75 (space)",
    description: "Wide, deep spacebar on the Hi75 mechanical keyboard.",
    samples: 6,
  },
  "hi75-knob": {
    group: "keyboard",
    title: "EPOMAKER x LEOBOG Hi75 (knob)",
    description: "Chunky rotary volume knob clicked down.",
    samples: 8,
  },
  "uhk-soft": {
    group: "keyboard",
    title: "UHK60 (gentle)",
    description: "Gentle tactile switch on an Ultimate Hacking Keyboard.",
    samples: 6,
  },
  "uhk-medium": {
    group: "keyboard",
    title: "UHK60 (medium)",
    description: "Medium tactile switch on an Ultimate Hacking Keyboard.",
    samples: 7,
  },
  "uhk-space": {
    group: "keyboard",
    title: "UHK60 (space)",
    description: "Spacebar on an Ultimate Hacking Keyboard.",
    samples: 4,
  },
  "halo-soft": {
    group: "keyboard",
    title: "NuPhy Halo75 V2 (gentle)",
    description: "Soft mechanical key press on a NuPhy Halo75 V2.",
    samples: 6,
  },
  "halo-hard": {
    group: "keyboard",
    title: "NuPhy Halo75 V2 (vigorous)",
    description: "Vigorous mechanical key press on a NuPhy Halo75 V2.",
    samples: 6,
  },
  "halo-space": {
    group: "keyboard",
    title: "NuPhy Halo75 V2 (space)",
    description: "Spacebar on a NuPhy Halo75 V2 mechanical keyboard.",
    samples: 7,
  },
  "halo-shift": {
    group: "keyboard",
    title: "NuPhy Halo75 V2 (shift)",
    description: "Stabilized Shift key on a NuPhy Halo75 V2.",
    samples: 7,
  },
  "asus-kbd-soft": {
    group: "keyboard",
    title: "ASUS Keyboard (soft)",
    description: "Soft low-profile key press on an ASUS keyboard.",
    samples: 8,
  },
  "asus-kbd-medium": {
    group: "keyboard",
    title: "ASUS Keyboard (medium)",
    description: "Medium low-profile key press on an ASUS keyboard.",
    samples: 6,
  },
  "asus-kbd-hard": {
    group: "keyboard",
    title: "ASUS Keyboard (hard)",
    description: "Firm low-profile key press on an ASUS keyboard.",
    samples: 5,
  },
  "asus-kbd-space": {
    group: "keyboard",
    title: "ASUS Keyboard (space)",
    description: "Spacebar on an ASUS low-profile keyboard.",
    samples: 6,
  },
  "asus-mouse": {
    group: "mouse",
    title: "ASUS Mouse",
    description: "Crisp primary click on an ASUS mouse.",
    samples: 7,
  },
  "rival-3": {
    group: "mouse",
    title: "SteelSeries Rival 3 (left click)",
    description: "Sharp left-button microswitch click on a SteelSeries Rival 3.",
    samples: 7,
  },
  "rival-3-middle": {
    group: "mouse",
    title: "SteelSeries Rival 3 (middle click)",
    description: "Scroll-wheel middle click on a SteelSeries Rival 3.",
    samples: 6,
  },
  "ergo-mx": {
    group: "mouse",
    title: "Logitech MX Ergo",
    description: "Soft button click on a Logitech MX Ergo trackball mouse.",
    samples: 6,
  },
  "mx-master-3": {
    group: "mouse",
    title: "Logitech MX Master 3",
    description: "Clean primary click on a Logitech MX Master 3 mouse.",
    samples: 4,
  },
  "ps5-dull": {
    group: "gamepad",
    title: "PS5 (dull)",
    description: "Muted membrane face button on a DualSense controller.",
    samples: 7,
  },
  "ps5-paddle": {
    group: "gamepad",
    title: "PS5 (paddle)",
    description: "Rear paddle click on a PS5 controller.",
    samples: 6,
  },
  "ps5-double": {
    group: "gamepad",
    title: "PS5 (double)",
    description: "Two-stage trigger/bumper click on a PS5 controller.",
    samples: 8,
  },
  "ps5-clicky": {
    group: "gamepad",
    title: "PS5 (clicky)",
    description: "Crisp clicky switch on a PS5 controller.",
    samples: 7,
  },
  "ps5-snappy": {
    group: "gamepad",
    title: "PS5 (snappy)",
    description: "Snappy, tight bumper press on a PS5 controller.",
    samples: 8,
  },
  "sd-standard": {
    group: "gamepad",
    title: "Steam Deck (standard)",
    description: "Standard button press on a Steam Deck.",
    samples: 7,
  },
  "sd-squelchy": {
    group: "gamepad",
    title: "Steam Deck (squelchy)",
    description: "Soft, slightly squelchy membrane button on a Steam Deck.",
    samples: 6,
  },
  "sd-resonant": {
    group: "gamepad",
    title: "Steam Deck (resonant)",
    description: "Hollow, resonant chassis click on a Steam Deck.",
    samples: 6,
  },
  "sd-distorted": {
    group: "gamepad",
    title: "Steam Deck (distorted)",
    description: "Crunchy, textured button press on a Steam Deck.",
    samples: 5,
  },
  "sd-metallic": {
    group: "gamepad",
    title: "Steam Deck (metallic)",
    description: "Bright click with a metallic ring on a Steam Deck.",
    samples: 7,
  },
  "sd-clicky": {
    group: "gamepad",
    title: "Steam Deck (clicky)",
    description: "Sharp microswitch click on a Steam Deck.",
    samples: 4,
  },
  iidx: {
    group: "gamepad",
    title: "Beatmania IIDX",
    description: "Arcade-style Beatmania IIDX controller button.",
    samples: 4,
  },
  "guitar-toggle-on": {
    group: "toggle",
    title: "Guitar Toggle (on)",
    description: "Mechanical pickup selector toggle flipped on.",
    samples: 6,
  },
  "guitar-toggle-off": {
    group: "toggle",
    title: "Guitar Toggle (off)",
    description: "Mechanical pickup selector toggle flipped off.",
    samples: 6,
  },
  "tonal-on": {
    group: "toggle",
    title: "Tonal (on)",
    description: "Pitched toggle click turning on.",
    samples: 4,
  },
  "tonal-off": {
    group: "toggle",
    title: "Tonal (off)",
    description: "Pitched toggle click turning off.",
    samples: 4,
  },
  "synth-on": {
    group: "toggle",
    title: "Synth Button (on)",
    description: "Hardware synthesizer button engaging on.",
    samples: 8,
  },
  "synth-off": {
    group: "toggle",
    title: "Synth Button (off)",
    description: "Hardware synthesizer button disengaging off.",
    samples: 8,
  },
  "lock-open": {
    group: "toggle",
    title: "Lock (open)",
    description: "Mechanical latch clicking open.",
    samples: 6,
  },
  "lock-closed": {
    group: "toggle",
    title: "Lock (closed)",
    description: "Mechanical latch snapping shut.",
    samples: 5,
  },
  "heated-blanket": {
    group: "misc",
    title: "Heated Blanket",
    description: "Clean, basic tactile button on a heated blanket remote.",
    samples: 7,
  },
  "led-blacklight": {
    group: "misc",
    title: "LED Blacklight",
    description: "Deep, heavy on/off switch on a handheld LED blacklight.",
    samples: 4,
  },
  "popper-dice": {
    group: "misc",
    title: "Dice Popper",
    description: "Board-game plastic dome popper with dice inside.",
    samples: 5,
  },
  "popper-empty": {
    group: "misc",
    title: "Dice Popper (empty)",
    description: "Board-game plastic dome popper without dice.",
    samples: 5,
  },
  "low-thumps": {
    group: "misc",
    title: "Rubber Buttons",
    description: "Low, soft thump of rubberized buttons.",
    samples: 6,
  },
  "raddy-low": {
    group: "misc",
    title: "Raddy Radio (low)",
    description: "Low-pitched button on a Raddy RF320 shortwave radio.",
    samples: 5,
  },
  "raddy-medium": {
    group: "misc",
    title: "Raddy Radio (medium)",
    description: "Mid-pitched button on a Raddy RF320 shortwave radio.",
    samples: 6,
  },
  "raddy-high": {
    group: "misc",
    title: "Raddy Radio (high)",
    description: "High-pitched button on a Raddy RF320 shortwave radio.",
    samples: 6,
  },
  "carson-microflip": {
    group: "misc",
    title: "Carson MicroFlip",
    description: "Pocket microscope switch click.",
    samples: 5,
  },
  "kvm-switch": {
    group: "misc",
    title: "KVM Switch",
    description: "Firm push-button on a hardware KVM switch.",
    samples: 5,
  },
  "treadmill-sharp": {
    group: "misc",
    title: "Treadmill Remote (sharp)",
    description: "Sharp dome switch on a treadmill remote control.",
    samples: 4,
  },
  "treadmill-pitched": {
    group: "misc",
    title: "Treadmill Remote (pitched)",
    description: "Slightly pitched dome switch on a treadmill remote.",
    samples: 4,
  },
  "treadmill-flinty": {
    group: "misc",
    title: "Treadmill Remote (flinty)",
    description: "Crisp, flinty dome switch on a treadmill remote.",
    samples: 4,
  },
  "camera-latch": {
    group: "misc",
    title: "Camera Latch",
    description: "Precision mechanical latch on a camera body.",
    samples: 5,
  },
} satisfies Record<string, Sound>;

export type SoundName = keyof typeof sounds;

export const soundNames = Object.keys(sounds) as SoundName[];

export const DEFAULT_SOUND: SoundName = "uhk-soft";

export const groups: Record<SoundGroup, string> = {
  keyboard: "Keyboard",
  mouse: "Mouse",
  gamepad: "Gamepad",
  toggle: "Toggle",
  misc: "Misc",
};

/** Compute the sprite offset and duration (in seconds) for a sound sample. */
export function spriteSlice(
  name: SoundName,
  variant: SoundVariant = "press",
  sampleIndex = 0,
): { offset: number; duration: number; index: number } {
  const count = sounds[name].samples;
  const index = ((Math.trunc(sampleIndex) % count) + count) % count;
  const base = index + 1;
  return variant === "press"
    ? { offset: base + SPRITE_PRESS_OFFSET, duration: SPRITE_PRESS_DURATION, index }
    : { offset: base + SPRITE_RELEASE_OFFSET, duration: SPRITE_RELEASE_DURATION, index };
}

/** iOS-style haptic feedback, each mapped to a recorded sound. */
export type Feedback =
  | "selection"
  | "light"
  | "medium"
  | "heavy"
  | "rigid"
  | "soft"
  | "success"
  | "warning"
  | "error";

export const feedback: Record<Feedback, { sound: SoundName; vibrate: number | number[] }> = {
  selection: { sound: "hi75-knob", vibrate: 8 },
  light: { sound: "uhk-soft", vibrate: 12 },
  medium: { sound: "hi75-medium", vibrate: 22 },
  heavy: { sound: "hi75-hard", vibrate: 36 },
  rigid: { sound: "guitar-toggle-on", vibrate: 14 },
  soft: { sound: "guitar-toggle-off", vibrate: 18 },
  success: { sound: "tonal-on", vibrate: [14, 70, 22] },
  warning: { sound: "synth-on", vibrate: [24, 90, 24] },
  error: { sound: "tonal-off", vibrate: [28, 60, 28, 60, 28] },
};
