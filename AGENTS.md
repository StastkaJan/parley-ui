# parley-ui: agent rules

Read `docs/spec.md` (scope + APIs) and `docs/web-guidance.md` (rules) before changing code. Out-of-scope features need the user's OK.

- Components live in `src/components/<name>/` (component, CSS, test, story). Export from `src/index.ts`.
- Platform for the top layer, Esc and dismiss (`<dialog>`, `popover`, anchor positioning); React hooks in `src/hooks/` for state, keyboard and focus. No div onClick, no positive tabindex, no third-party behaviour libraries.
- MUST: visible `:focus-visible` ring; full keyboard path; focus returns to the trigger after overlays close.
- MUST: rest props spread on the root, `className` merged, `ref` accepted (React 19, no `forwardRef`), `data-slot` on each part, controlled + uncontrolled for stateful props, variants as string enums.
- MUST: colours, radius, spacing and motion only from tokens in `src/styles/tokens.css`; style states via `[data-*]` / `[aria-*]` selectors; motion inside `prefers-reduced-motion: no-preference`.
- Newly available Baseline features only as progressive enhancement with a working fallback.
- Every component ships a keyboard test + `jest-axe` test + story. Run `npm run check` before saying done.
- Never claim "WCAG compliant"; list what was tested instead.
