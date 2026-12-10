# @hugocxl/sounds

### Real clicks. A lot of feel.

55 multi-sampled tactile button, keyboard, mouse, gamepad, and toggle recordings
for the web and Apple platforms, powered by Josh W. Comeau's
[Button Sounds](https://buttons.joshwcomeau.com) (MIT).

Each sound ships as a bundled MP3 sprite with 4 to 8 recorded press and release
samples, played through Web Audio (on the web) or `AVAudioEngine` (in Swift) so
repeated presses never sound identical.

Hear every sound and read the docs at **https://hugocxl.github.io/sounds/**.

```ts
import { press, release, haptic } from "@hugocxl/sounds";

button.addEventListener("pointerdown", () => press("uhk-soft"));
button.addEventListener("pointerup", () => release("uhk-soft"));
haptic("success");
```

Every sound is cataloged in [`catalog.ts`](packages/sounds/src/catalog.ts),
and `Sources/Sounds/Catalog.swift` is generated from it so JS and Swift stay in
exact sync.

## Swift

```swift
.package(url: "https://github.com/hugocxl/sounds.git", from: "1.0.0")
// target dependency: .product(name: "Sounds", package: "sounds")
```

## Develop

```sh
pnpm install
pnpm test             # build the package, check the catalog, Swift sync and npm files
swift test            # Swift tests (macOS)
pnpm run pack:check   # list the files a publish would include
```

Every push to `main` that passes `.github/workflows/release.yml` publishes a new npm version
through trusted publishing with provenance, a GitHub release with the tarball and its checksum,
and a plain `1.0.<run>` tag for Swift Package Manager. The npm package also ships an agent
skill in `skills/sounds/`.

## Credits

All audio recordings are from [Button Sounds](https://buttons.joshwcomeau.com)
by Josh W. Comeau (`joshwcomeau/button-sounds`), licensed under the MIT License.
See [NOTICE](NOTICE).

Previously part of hugocxl/stack.
