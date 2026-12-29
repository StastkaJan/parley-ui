---
"parley-ui": major
---

**What:** components are styled out of the box. Each component renders its CSS, plus the shared tokens and base styles, as a React 19 `<style href precedence>` that React moves into `<head>` once per page, also during server rendering. `ParleyProvider` gets three props: `layerOrder` (the cascade layer order, default `"parley.base, parley.components"`), `injectStyles` (default `true`) and `nonce` (for a nonce-based Content Security Policy). `parley-ui/styles.css` and `parley-ui/css/*.css` still ship. Each component's size now includes its CSS (Button 1.0 → 3.0 kB gzip, of which 1.1 kB is the shared base).

**Why:** components rendered as bare HTML until the app found and imported the stylesheet.

**How to migrate:**
- Nothing to do if you import `parley-ui/styles.css` and do not use Tailwind: the injected CSS is the same, so the import can go.
- To keep loading the CSS file yourself (for example under a strict CSP in Next.js), wrap the app in `<ParleyProvider injectStyles={false}>`.
- With Tailwind CSS v4, pass `layerOrder="theme, base, parley, components, utilities"` to `ParleyProvider` and keep `@layer theme, base, parley, components, utilities;` as the first line of your CSS. Without the prop, React puts parley's layer order first and Tailwind's reset removes button backgrounds and borders.
- With a nonce-based `style-src`, pass the nonce to `ParleyProvider`, and on the server to React's streaming render as `nonce: { style }`. See the Getting started guide.
