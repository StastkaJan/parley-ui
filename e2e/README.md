# E2E tests (Playwright)

Real-browser checks for what unit tests can't cover: positioning, light dismiss across layers, focus trap, `:focus-visible`, layout. The list below is from v0.1; specs for chat components move to the chat module.

- Run against the **built Storybook** (`storybook build` → served by `vite preview` in `webServer`). Stories are opened via `iframe.html?id=<story-id>`.
- Projects: `chromium`, `firefox`, `webkit` (`*.spec.ts`), and `visual` (`*.visual.ts`, run only through `pnpm test:visual` in the pinned image). CI runs all of them.
- Helpers in `e2e/helpers.ts`: `gotoStory(page, id, { scheme, dir, locale })`, `expectNoAxeViolations(page)`.
- Each test also runs `@axe-core/playwright` on the open state.
- One file per component that lists e2e in its README: `e2e/<name>.spec.ts`.
- Locators by role and name only (`getByRole`), never by CSS class.

## Gotchas

Unit tests (Vitest browser mode, Chromium only) can be all green while these fail in Firefox or WebKit, so run the e2e suite before saying done.

- Install the browsers first (`npx playwright install`), otherwise the suite never runs.
- `getByRole` still finds `inert` elements. Assert inertness with focus or `document.elementFromPoint`.
- Press Tab only after the story has rendered.
- Scope axe to WCAG tags. On a bare story iframe the page-level rules (`landmark-one-main`, `page-has-heading-one`, `region`) always fail.
- A Tab-out test needs focusable elements around the trigger in its story.
- Several agents fixing e2e at once: one Storybook dev server on the Playwright port with `reuseExistingServer`, not parallel builds.

## Required specs

| File | What it proves |
|---|---|
| `dialog.spec.ts` | Opens via trigger; focus is inside; Tab stays inside (focus trap); the outside is `inert` (plan ADR-7 patch); Esc closes; focus returns to the trigger |
| `menu.spec.ts` | ↓ opens and focuses the first item; arrows/typeahead; Enter selects; Esc returns focus; clicking outside closes |
| `tooltip.spec.ts` | Keyboard focus shows it instantly; it sits next to the trigger (bounding boxes) and flips near the viewport edge; Esc hides |
| `combobox.spec.ts` | Typing filters; arrows move the active option; Enter selects; the listbox is positioned under the input |
| `form.spec.ts` | Demo settings: an empty save shows the error summary with focus; links focus fields; a valid save shows the toast |
| `theme.spec.ts` | Setting `--parley-color-primary` on a wrapper changes the Button background (computed style) |
| `focus-visible.spec.ts` | Keyboard focus shows a ring (outline width > 0); mouse click on a Button doesn't |
