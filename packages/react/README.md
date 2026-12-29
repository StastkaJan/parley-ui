# parley-ui

Accessible, styled React components you theme with plain CSS variables. Every built-in string is translatable (English and Czech included). Behaviour comes from [Zag.js](https://zagjs.com) state machines, copied into the package.

```sh
npm install parley-ui
```

```tsx
import { Button } from "parley-ui"
```

No CSS import: each component brings its own CSS through React 19 `<style>` elements. To load `parley-ui/styles.css` yourself instead, wrap the app in `<ParleyProvider injectStyles={false}>`. Tailwind CSS v4, Content Security Policy: see the Getting started guide.

Docs, accessibility test results and the changelog: https://github.com/StastkaJan/parley-ui

MIT licence. Bundled third-party code is listed in `THIRD_PARTY_NOTICES.md`.
