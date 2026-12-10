# Docs

Add real, multi-sampled tactile sounds to any web interface in a few lines. Every sound is a bundled MP3 sprite with 4 to 8 recorded press and release samples from Josh W. Comeau's [Button Sounds](https://buttons.joshwcomeau.com).

## Install

```sh
npm install @hugocxl/sounds
```

The package has zero runtime dependencies and works with any bundler, in plain JavaScript, React, Vue, Svelte or anything else that runs in a browser.

## Play a sound

Call `press` on `pointerdown` and `release` on `pointerup`, or `play` for a one-shot press.

```ts
import { press, release } from "@hugocxl/sounds";

button.addEventListener("pointerdown", () => press("uhk-soft"));
button.addEventListener("pointerup", () => release("uhk-soft"));
```

Or use `wireUp` to preload the sprite and attach both `pointerdown` and `pointerup` listeners at once:

```ts
import { wireUp } from "@hugocxl/sounds";

const unwire = wireUp(button, "hi75-medium", { pitchVariation: 0.08 });
```

Browsers only start audio after the visitor interacts with the page, so play the first sound from an event handler such as `pointerdown`, `click` or `keydown`. Importing the package during server rendering is safe: nothing happens until a sound plays.

## Recommended pairings

You can hear all 55 recorded sounds on the [website](https://hugocxl.github.io/sounds/#listen). Here are solid defaults for common interface controls:

| Control or moment | Sound |
| --- | --- |
| Standard button | `press("uhk-soft")` on `pointerdown`, `release("uhk-soft")` on `pointerup` |
| Primary button | `press("hi75-medium")` on `pointerdown`, `release("hi75-medium")` on `pointerup` |
| Checkbox, switch, toggle | `play("guitar-toggle-on")` when on, `play("guitar-toggle-off")` when off |
| Slider detent, knob, tab, segmented control | `play("hi75-knob")` |
| Selection moving in a list | `play("mx-master-3")` |
| Typing in a text field | `hi75-soft` for keys, `hi75-space` for Space, `halo-shift` for Enter/Backspace/Tab |
| Dialog, menu, or drawer opening | `play("lock-open")` (and `play("lock-closed")` when closing) |
| Action results | `play("tonal-on")` for success, `play("synth-on")` for warning, `play("tonal-off")` for error |

## Haptics

If you already think in iOS haptics, call `haptic` instead. It plays a matching recorded sound and vibrates on devices that support it.

```ts
import { haptic } from "@hugocxl/sounds";

haptic("selection"); // hi75-knob
haptic("light");     // uhk-soft
haptic("medium");    // hi75-medium
haptic("heavy");     // hi75-hard
haptic("rigid");     // guitar-toggle-on
haptic("soft");      // guitar-toggle-off
haptic("success");   // tonal-on
haptic("warning");   // synth-on
haptic("error");     // tonal-off
```

## Typing

Give a text field the sound of a real mechanical keyboard.

```ts
import { press, release } from "@hugocxl/sounds";

input.addEventListener("keydown", (event) => {
  if (event.repeat) return press("hi75-knob");
  if (event.key === " ") press("hi75-space");
  else if (["Enter", "Backspace", "Delete", "Tab"].includes(event.key)) press("halo-shift");
  else if (event.key.length === 1) press("hi75-soft");
});
input.addEventListener("keyup", (event) => {
  if (event.key === " ") release("hi75-space");
  else if (["Enter", "Backspace", "Delete", "Tab"].includes(event.key)) release("halo-shift");
  else if (event.key.length === 1) release("hi75-soft");
});
```

## In React

Sounds are plain function calls, so they need no provider or hook.

```tsx
import { press, release } from "@hugocxl/sounds";

export function SaveButton({ onSave }) {
  return (
    <button
      onPointerDown={() => press("hi75-medium")}
      onPointerUp={() => release("hi75-medium")}
      onClick={onSave}
    >
      Save
    </button>
  );
}
```

## Preloading and custom asset paths

By default, `.mp3` sprites resolve relative to the package's bundled `assets/` folder (which Vite, Webpack 5, Astro, and native ESM handle automatically). If you copy the MP3 files into your own `public/sounds/` directory, point the engine at it once on startup:

```ts
import { setBaseUrl, preload } from "@hugocxl/sounds";

setBaseUrl("/sounds/");
preload("uhk-soft");
```

## Volume and mute

```ts
import { setEnabled, setVolume } from "@hugocxl/sounds";

setVolume(0.4);    // from 0 to 1, 0.55 by default
setEnabled(false); // mute every sound, for example from a setting
```

Respect visitors who turn sound off: keep the choice in your own settings and call `setEnabled` when the page loads.

## Credits and license

The code and the sounds are MIT licensed. All 55 multi-sampled audio recordings are from [Button Sounds](https://buttons.joshwcomeau.com) by Josh W. Comeau (`joshwcomeau/button-sounds`), Copyright (c) 2026-present Josh Comeau.
