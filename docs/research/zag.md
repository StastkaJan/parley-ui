# Zag.js as the vendored behaviour core: verified facts

Checked 2026-12-18 against the npm tarballs of `@zag-js/*` 1.49.4 (`npm pack`, grep over `dist/*.mjs`) and the npm registry and downloads API.

| Fact | Evidence | Consequence for parley |
|---|---|---|
| Licence MIT, current version 1.49.4; the machines are framework-agnostic | `npm view @zag-js/core license version` | Copying is allowed; keep the notice (plan ADR-2) |
| Machines live in `packages/machines/*` | `gh api repos/chakra-ui/zag/contents/packages/machines` | About 50 machines: accordion … tree-view, including date-picker, file-upload, tags-input |
| The dialog is a `div` with `role: "dialog"`, `trapFocus`, `ariaHidden` on siblings and `preventBodyScroll`. There is no `showModal` / `<dialog>`. | grep of `@zag-js/dialog` dist | Overlays don't use the top layer (plan ADR-7) |
| `presence` detects exit through `animationName` / `animationend` only. There is no `transitionend`. | grep of `@zag-js/presence` dist | Exit motion must use CSS keyframes (plan §8) |
| The React binding `@zag-js/react` is about 12.5 kB of unminified `.mjs`. It depends on `core`, `store`, `types` and `utils`. | tarball `wc -c`, `npm view` | Copy it as-is instead of writing our own `useMachine` |
| `@zag-js/popper` depends on `@floating-ui/dom` ^1.7.6 (MIT, 162 M/wk) | `npm view @zag-js/popper@1.49.4 dependencies` | One runtime npm dependency, or vendor it too (plan ADR-5) |
| `@zag-js/date-utils` has `@internationalized/date` >= 3 (Apache-2.0, 29 M/wk) as a peer | `npm view` | Tier D needs it plus an Apache-2.0 NOTICE |
| The dialog pulls in core, types, utils, anatomy, dom-query, focus-trap, aria-hidden, dismissable and remove-scroll | `npm view @zag-js/dialog@1.49.4 dependencies` | "Copy only what we use" still means about 9 internal packages per overlay |
| Chakra UI v3 is styled, React-only, built on Ark/Zag and uses an Emotion runtime: 2.6 M/wk, MIT, 3.38.0 | npm | The closest precedent: "styled on Zag" works at scale |
| Skeleton React is built on Zag and Tailwind: 3.6 k/wk | npm | Small precedent |

Not measured yet: the gzipped size of Button, Dialog and Combobox built from the vendored core. Phase 0 measures them and fixes the budgets.
