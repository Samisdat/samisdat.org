# Fumadocs robot arm

Third-party code from [fuma-nama/fumadocs](https://github.com/fuma-nama/fumadocs), MIT, Copyright (c) 2023 Fuma.
The license text is in `LICENSE` and is also served at `/licenses/fumadocs.txt`.

Source: commit `5096d7931485ab41bbffcfdf7acff8d594fd4d53`, `apps/docs/app/[lang]/(landing)/`.

| File        | Original                 | Changes                                        |
| ----------- | ------------------------ | ---------------------------------------------- |
| `mesh.ts`   | `lib/mesh.ts`            | none                                           |
| `dither.ts` | `lib/dither.ts`          | none                                           |
| `scene.ts`  | `sections/write/scene.ts`| import path                                    |
| `motion.ts` | `lib/motion.ts`          | easings removed (they need `motion/react`)     |
| `theme.ts`  | `lib/theme.ts`           | rewritten for `data-theme`                     |

The files in `../../` with a Fumadocs note at the top are adapted from
`sections/write/engine.ts` and `sections/write/rail.tsx`. The typing sequence, the page that gets
"printed" and the mascot riding on the carriage are left out.

Formatting and linting skip this folder on purpose, so it can be diffed against the original.
