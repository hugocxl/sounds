# Working on @hugocxl/sounds

55 multi-sampled tactile interface sounds from Josh W. Comeau's
[Button Sounds](https://buttons.joshwcomeau.com) (MIT), published as one npm package
(`packages/sounds`, TypeScript compiled to `dist/` with bundled MP3 sprites in `assets/`)
and the `Sounds` library of the `hugocxlStack` Swift package (`Sources/Sounds`, declared
in the monorepo root `Package.swift`). Its pages live in the stack website, `website/src/pages/sounds/`, built from `@hugocxl/components`.

## Layout

- `Sources/Sounds/Resources/*.mp3`: the 55 multi-sampled MP3 sprites (single source of truth
  in git; copied into `packages/sounds/assets/` during `pnpm run build`).
- `packages/sounds/src/catalog.ts`: every sound's metadata, sample count, group, sprite
  slice timing, and the haptic map.
- `packages/sounds/src/engine.ts`: Web Audio sprite player (`play`, `press`, `release`,
  `wireUp`, `preload`, `haptic`, `setBaseUrl`, volume and mute).
- `Sources/Sounds/Catalog.swift` is generated from the catalog by `pnpm run sync:swift`; never
  edit it by hand. `Engine.swift` decodes and slices the bundled MP3 sprites via `AVAudioEngine`.
- `docs/USAGE.md`: the docs page of the website.
- `packages/sounds/skills/sounds/SKILL.md`: the agent skill (below).

## Check before you commit

```sh
pnpm install
pnpm run typecheck
pnpm test               # builds, checks the catalog, Swift sync, the skill and what npm ships
pnpm run test:swift     # Swift tests (macOS)
pnpm run dev            # the stack website at http://localhost:4330/stack/sounds/
```

## The agent skill

`packages/sounds/skills/sounds/SKILL.md` is what agents in other projects read. It ships in
the npm package and is installed into projects by
[@hugocxl/stack](https://github.com/hugocxl/stack). When you add, rename or remap a sound or
haptic, update the skill's catalog and haptic mapping in the same commit; `tests/skill.test.mjs`
fails otherwise.

## Releases

Every push to `main` that changes `sounds/` and passes `.github/workflows/sounds.yml` publishes
a new npm version and a GitHub release tagged `sounds-v<version>`, then redeploys the stack
website with it. Work on a branch and merge when it is ready. Write commit messages as a
short imperative sentence.
