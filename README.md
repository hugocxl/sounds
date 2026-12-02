# @hugocxl/sounds

### Real clicks. A lot of feel.

55 multi-sampled tactile button, keyboard, mouse, gamepad, and toggle recordings
for the web and Apple platforms, powered by Josh W. Comeau's
[Button Sounds](https://buttons.joshwcomeau.com) (MIT).

Each sound ships as a bundled MP3 sprite with 4 to 8 recorded press and release
samples, played through Web Audio (on the web) or `AVAudioEngine` (in Swift) so
repeated presses never sound identical.

```ts
import { press, release, haptic } from "@hugocxl/sounds";

button.addEventListener("pointerdown", () => press("uhk-soft"));
button.addEventListener("pointerup", () => release("uhk-soft"));
haptic("success");
```

Every sound is cataloged in [`catalog.ts`](packages/sounds/src/catalog.ts),
and `Sources/Sounds/Catalog.swift` is generated from it so JS and Swift stay in
exact sync.

## Develop

```sh
pnpm install
pnpm run dev          # the stack website at http://localhost:4330/stack/sounds/
pnpm test             # build the package, check the catalog, Swift sync and npm files
pnpm run test:swift   # Swift tests (macOS)
pnpm run pack:check   # list the files a publish would include
```

The website follows [@hugocxl/design-system](https://hugocxl.github.io/stack/design-system/).
Its pages are part of the stack website (`website/` at the repository root), rendered by Astro
from `@hugocxl/components` with `docs/USAGE.md` as the docs page, and GitHub Pages deploys it
after every release.

## Release

Every push to `main` that passes validation is released: the version becomes `0.1.<run number>`,
npm publishes it through trusted publishing with provenance, and a GitHub release keeps the
tarball and its checksum.

## Part of a stack

Four libraries, designed to work as one.

- **[@hugocxl/icons](https://hugocxl.github.io/stack/icons/)** labels what people can do.
- **[@hugocxl/vectors](https://hugocxl.github.io/stack/vectors/)** illustrates what you mean.
- **[@hugocxl/sounds](https://hugocxl.github.io/stack/sounds/)** makes it feel like something.
- **[@hugocxl/design-system](https://hugocxl.github.io/stack/design-system/)** gives them the type, color and space to live in.

**Building with an AI agent?** The package ships an agent skill in `skills/sounds/`, and
[hugocxl/stack](https://github.com/hugocxl/stack) sets up any project so every agent uses the
four libraries the same way.

## Credits

All audio recordings are from [Button Sounds](https://buttons.joshwcomeau.com)
by Josh W. Comeau (`joshwcomeau/button-sounds`), licensed under the MIT License.
See [NOTICE](NOTICE).
