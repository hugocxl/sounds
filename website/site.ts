// Site behavior: the pages play their own sounds, straight from the bundled MP3 sprites.
import { press, release, haptic, setBaseUrl, type Feedback, type SoundName } from "../packages/sounds/src/index.js";

setBaseUrl("./assets/");

// A button activated by keyboard sends a click with no pointer before it.
const pressed = (event: Event) => event.type === "pointerdown" || (event as MouseEvent).detail === 0;

let activeRelease: SoundName | null = null;

for (const type of ["pointerdown", "click"]) {
  document.addEventListener(type, (event) => {
    if (type === "pointerdown" && (event as PointerEvent).button !== 0) return;
    if (!pressed(event)) return;
    const target = event.target as Element;
    const sound = target.closest<HTMLElement>("[data-sound]")?.dataset.sound as SoundName | undefined;
    const kind = target.closest<HTMLElement>("[data-haptic]")?.dataset.haptic as Feedback | undefined;
    if (sound) {
      press(sound);
      if (type === "pointerdown") activeRelease = sound;
    } else if (kind) {
      haptic(kind);
    } else if (target.closest(".ds-button")) {
      press("hi75-medium");
      if (type === "pointerdown") activeRelease = "hi75-medium";
    } else if (target.closest(".ds-theme, .ds-code button, .site-text-button")) {
      press("uhk-soft");
      if (type === "pointerdown") activeRelease = "uhk-soft";
    }
  });
}

window.addEventListener("pointerup", () => {
  if (activeRelease) {
    release(activeRelease);
    activeRelease = null;
  }
});

const typing = document.querySelector<HTMLInputElement>("#typing-field");
typing?.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
  if (event.repeat) return press("hi75-knob");
  if (event.key === " ") press("hi75-space");
  else if (["Enter", "Backspace", "Delete", "Tab"].includes(event.key)) press("halo-shift");
  else if (event.key.length === 1) press("hi75-soft");
});
typing?.addEventListener("keyup", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === " ") release("hi75-space");
  else if (["Enter", "Backspace", "Delete", "Tab"].includes(event.key)) release("halo-shift");
  else if (event.key.length === 1) release("hi75-soft");
});
