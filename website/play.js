// Plays the rows of the home page with @hugocxl/sounds itself, from the copy the build puts in
// lib/. Press and hold a row to hear the press, let go to hear the release. A row is a link to
// the sound's MP3 sprite, so without this script it still opens the recording.
import { haptic, preload, press, release } from "./lib/dist/index.js";

const target = (event, attribute) => event.target.closest?.(`[${attribute}]`);
let held = null;

// Fetch a sprite when the pointer or focus reaches its row, so the first press has no delay.
const warm = (event) => {
  const row = target(event, "data-sound");
  if (row) preload(row.dataset.sound);
};
addEventListener("pointerover", warm);
addEventListener("focusin", warm);

addEventListener("pointerdown", (event) => {
  const row = target(event, "data-sound");
  if (!row || event.button !== 0) return;
  held = row.dataset.sound;
  press(held);
});
addEventListener("pointerup", () => {
  if (held) release(held);
  held = null;
});
addEventListener("pointercancel", () => {
  held = null;
});

addEventListener("click", (event) => {
  const row = target(event, "data-sound") ?? target(event, "data-haptic");
  if (!row) return;
  event.preventDefault();
  if (row.dataset.haptic) haptic(row.dataset.haptic);
  // A key press has no pointer events: play the press, then the release.
  else if (event.detail === 0) {
    press(row.dataset.sound);
    setTimeout(() => release(row.dataset.sound), 150);
  }
});
