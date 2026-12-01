# parley-ui

React + TypeScript components for chat and voice assistant interfaces. The web platform handles the top layer, Esc and dismiss (`<dialog>`, `popover`, CSS anchor positioning). Our own React hooks handle state, keyboard navigation and focus. Every colour and size is a CSS variable and every piece of text is overridable, with English defaults and a Czech set included. No runtime dependencies besides React.

## Docs

- [Spec](docs/spec.md): scope, decisions, component index, demo, build plan
- [Web guidance](docs/web-guidance.md): the Baseline, accessibility and performance rules every component follows
- [Conventions](docs/conventions.md): folder layout, API, theming, messages, tests, docs pages, definition of done
- Each component: `src/components/<Name>/README.md`
- Hooks: [src/hooks/README.md](src/hooks/README.md) · Provider and messages: [src/provider/README.md](src/provider/README.md) · E2E: [e2e/README.md](e2e/README.md)

Status: **docs only**. Implementation starts after the spec is approved.
