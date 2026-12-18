# ParleyProvider and messages

> Moves to `packages/react/src/provider/` and `packages/core/src/messages/` in phase 0 (docs/conventions.md §1). The provider also takes `locale` (used by `Intl`).

Optional. Without it everything works with the English defaults.

## API
`<ParleyProvider messages?={PartialMessages} dir?="ltr|rtl" theme?={string}>`
- `messages`: deep partial of the `Messages` type; merged over `en`.
- `dir`: given to the hooks that care about direction (roving focus, anchor flip). Default: read from the closest `dir` attribute.
- `theme`: sets `data-parley-theme="<name>"` on a wrapper `div` (`display: contents`), so a theme defined in CSS as `[data-parley-theme="acme"] { --parley-color-primary: … }` applies only inside.

## messages.ts
- `export type Messages = { button: {…}, dialog: {…}, … }`: one slice per component; keys listed in each component README.
- `export const en: Messages`
- `useMessages<K extends keyof Messages>(key: K, override?: Partial<Messages[K]>): Messages[K]`
- `formValidation` slice: one function per `ValidityState` key: `valueMissing(label)`, `typeMismatch(label)`, `tooShort(label, min)`, `tooLong`, `rangeUnderflow(label, min)`, `rangeOverflow(label, max)`, `stepMismatch`, `patternMismatch(label)`, `badInput(label)`.

## cs.ts
- `export const cs: Messages`: a full Czech translation.
- Test: `Object.keys` deep-equal between `en` and `cs`, so a missing key fails.

## Tests
- A provider override changes a component's text; the component prop beats the provider; nested providers merge.
- `theme` puts `data-parley-theme` on the wrapper.
