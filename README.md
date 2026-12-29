# parley-ui

An accessible, styled React component library that you theme with plain CSS variables. Components are styled out of the box: each one brings its own CSS, with no stylesheet to import.
- **Behaviour** comes from Zag.js state machines copied into this repo.
- **Strings:** every built-in string is translatable, with English and Czech included.
- **Accessibility:** built to WCAG 2.2 AA. Every component is checked with axe in its unit tests, and the components whose behaviour differs between browsers also run keyboard end-to-end tests in Chromium, Firefox and WebKit. The screen-reader pass is still to do; the Accessibility guide lists the dated results.
- **Planned:** other frameworks, and an AI chat and voice module.

## Docs
- [Live Storybook](https://stastkajan.github.io/parley-ui/): every component, its stories and docs pages
- [Scope](docs/spec.md) and [Plan](docs/plan.md): decisions, components, roadmap
- [Conventions](docs/conventions.md): how components are built, tested and documented
- [Web guidance](docs/web-guidance.md): browser target, accessibility, performance
- [Contributing](CONTRIBUTING.md) · [Agent rules](AGENTS.md)

Status: **1.0 release candidate**. Tiers A–C are built (45 components) and documented in Storybook. Every component is unit-tested with axe in Chromium; the 18 whose behaviour differs between engines also run end-to-end in Chromium, Firefox and WebKit. Screen-reader testing and the first npm release are still to do; see the Accessibility guide in Storybook.

## Licence
[MIT](LICENSE). The vendored Zag.js code keeps its MIT notice; see `THIRD_PARTY_NOTICES.md`.
