# Working on @hugocxl/sounds

55 multi-sampled tactile interface sounds from Josh W. Comeau's
[Button Sounds](https://buttons.joshwcomeau.com) (MIT), published as one npm package
(`packages/sounds`, TypeScript compiled to `dist/` with bundled MP3 sprites in `assets/`)
and the `Sounds` Swift library (`Sources/Sounds`, declared in the root `Package.swift`).
Previously part of hugocxl/stack.

## Layout

- `Sources/Sounds/Resources/*.mp3`: the 55 multi-sampled MP3 sprites (single source of truth
  in git; copied into `packages/sounds/assets/` during `pnpm run build`).
- `packages/sounds/src/catalog.ts`: every sound's metadata, sample count, group, sprite
  slice timing, and the haptic map.
- `packages/sounds/src/engine.ts`: Web Audio sprite player (`play`, `press`, `release`,
  `wireUp`, `preload`, `haptic`, `setBaseUrl`, volume and mute).
- `Sources/Sounds/Catalog.swift` is generated from the catalog by `pnpm run sync:swift`; never
  edit it by hand. `Engine.swift` decodes and slices the bundled MP3 sprites via `AVAudioEngine`.
- `docs/USAGE.md`: the usage guide.
- `packages/sounds/skills/sounds/SKILL.md`: the agent skill (below).

## Website

`website/` is the site at https://hugocxl.github.io/sounds/: a home page where every sound plays
(grouped as the catalog groups them) and a docs page rendered from `docs/USAGE.md`, in
`@hugocxl/design` markup with no CSS of its own. It is its own npm project (not in the pnpm
workspace or the npm package) and plays the published `@hugocxl/sounds`, whose `dist/` and
`assets/` the build copies into `_site/lib/`.

```sh
cd website && npm ci
npm run build:site    # _site/
npm run check:site    # links, design contract, one playable row per sound
```

`.github/workflows/pages.yml` deploys it through `hugocxl/workflows` `reusable-pages.yml` on
pushes to `main` that touch `website/` or `docs/USAGE.md`.

## Check before you commit

```sh
pnpm install
pnpm run typecheck
pnpm test               # builds, checks the catalog, Swift sync, the skill and what npm ships
swift test              # Swift tests (macOS)
```

Enable the commit hook once per clone: `git config core.hooksPath .githooks`. Commit
messages are `<Added|Changed|Removed|Improved|Fixed>: <One user-facing sentence.>`.

## The agent skill

`packages/sounds/skills/sounds/SKILL.md` is what agents in other projects read. It ships in
the npm package. When you add, rename or remap a sound or
haptic, update the skill's catalog and haptic mapping in the same commit; `tests/skill.test.mjs`
fails otherwise.

## Releases

Every push to `main` that passes `.github/workflows/release.yml` publishes a new npm version
(`0.1.<19 + run>`, via npm trusted publishing from `release.yml`), a GitHub release tagged
`sounds-v<version>`, and a plain `1.0.<run>` tag for Swift Package Manager.
