import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  sounds,
  soundNames,
  groups,
  feedback,
  duration,
  spriteSlice,
  resolveSoundUrl,
  setBaseUrl,
  getBaseUrl,
} from "../packages/sounds/dist/index.js";

test("catalog contains all 55 button-sounds with valid metadata and bundled MP3 sprites", () => {
  assert.equal(soundNames.length, 55);
  for (const name of soundNames) {
    const sound = sounds[name];
    assert.ok(sound.group in groups, `${name} has a known group`);
    assert.ok(sound.title.length > 0, `${name} has a title`);
    assert.ok(sound.description.length > 0, `${name} has a description`);
    assert.ok(sound.samples >= 4 && sound.samples <= 8, `${name} has 4–8 sample pairs`);
    assert.ok(existsSync(`packages/sounds/assets/${name}.mp3`), `${name}.mp3 is copied to assets/`);
    assert.ok(existsSync(`Sources/Sounds/Resources/${name}.mp3`), `${name}.mp3 is in Swift Resources/`);
  }
});

test("spriteSlice computes press and release offsets and wraps sample indices", () => {
  const press0 = spriteSlice("uhk-soft", "press", 0);
  assert.deepEqual(press0, { offset: 1, duration: 0.19, index: 0 });
  const release0 = spriteSlice("uhk-soft", "release", 0);
  assert.deepEqual(release0, { offset: 1.2, duration: 0.79, index: 0 });
  const wrapped = spriteSlice("uhk-soft", "press", sounds["uhk-soft"].samples);
  assert.deepEqual(wrapped, press0);
  const negative = spriteSlice("uhk-soft", "press", -1);
  assert.equal(negative.index, sounds["uhk-soft"].samples - 1);
  assert.equal(duration("uhk-soft", "press"), 0.19);
  assert.equal(duration("uhk-soft", "release"), 0.79);
});

test("setBaseUrl overrides resolveSoundUrl", () => {
  const original = getBaseUrl();
  setBaseUrl("/custom/sounds");
  assert.equal(resolveSoundUrl("uhk-soft"), "/custom/sounds/uhk-soft.mp3");
  setBaseUrl(null);
  assert.equal(getBaseUrl(), original);
});

test("every haptic maps to a real sound", () => {
  for (const [kind, { sound }] of Object.entries(feedback)) {
    assert.ok(sound in sounds, `${kind} plays ${sound}`);
  }
});

test("importing and calling playback without Web Audio is safe", async () => {
  const { play, press, release, preload, haptic } = await import("../packages/sounds/dist/index.js");
  assert.doesNotThrow(() => preload("uhk-soft"));
  assert.doesNotThrow(() => play("uhk-soft"));
  assert.doesNotThrow(() => press("hi75-medium"));
  assert.doesNotThrow(() => release("hi75-medium"));
  assert.doesNotThrow(() => haptic("success"));
});
