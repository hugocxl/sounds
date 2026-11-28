import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

test("the npm package ships the build, types, MP3 assets, license and readme only", () => {
  const [pack] = JSON.parse(
    execFileSync("npm", ["pack", "-w", "@hugocxl/sounds", "--dry-run", "--json", "--ignore-scripts"], {
      encoding: "utf8",
    }),
  );
  const files = pack.files.map((file) => file.path);
  for (const expected of ["dist/index.js", "dist/index.d.ts", "assets/uhk-soft.mp3", "README.md", "package.json"]) {
    assert.ok(files.includes(expected), `ships ${expected}`);
  }
  const mp3s = files.filter((file) => file.startsWith("assets/") && file.endsWith(".mp3"));
  assert.equal(mp3s.length, 55, "ships all 55 MP3 sprites");
  assert.ok(!files.some((file) => file.startsWith("src/")), "does not ship sources");
});

test("the package resolves by name", async () => {
  const sounds = await import("@hugocxl/sounds");
  assert.equal(typeof sounds.play, "function");
  assert.equal(typeof sounds.press, "function");
  assert.equal(typeof sounds.release, "function");
  assert.equal(typeof sounds.wireUp, "function");
});
