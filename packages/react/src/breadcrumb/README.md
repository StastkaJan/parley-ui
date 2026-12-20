# Breadcrumb

The trail of links from the site root to the current page.

## When to use
- **Use** on pages deep in a hierarchy, so people can see where they are and go up a level.
- **Don't use** as the main navigation, for steps in a process (use a stepper or headings), or on a flat site with one level.

## API
`<Breadcrumb.Root messages?>` > `<Breadcrumb.Item>` > `<Breadcrumb.Link href current?>`

| Part | Props | Notes |
|---|---|---|
| `Breadcrumb.Root` | `messages?: MessageOverrides<"breadcrumb">` + nav props | `<nav aria-label>` > `<ol>` |
| `Breadcrumb.Item` | li props | One step |
| `Breadcrumb.Link` | `current?: boolean` (default `false`) + anchor props | `href` must be http, https, mailto or relative; other URLs are dropped. Set `current` on the last link |

Every part accepts `className`, rest props and `ref`; `Item` and `Link` outside `Breadcrumb.Root` throw "Breadcrumb.<Part> must be used inside Breadcrumb.Root".

## Anatomy
`nav.parley-breadcrumb[data-scope="breadcrumb"][data-part="root"]` > `ol[data-part="list"]` > `li.parley-breadcrumb-item[data-part="item"]` > `a.parley-breadcrumb-link[data-part="link"][aria-current]`

## Keyboard
| Key | Action |
|---|---|
| Tab / Shift+Tab | Moves through the links (native) |
| Enter on a link | Follows it (native) |

## Accessibility
- A `navigation` landmark named from `breadcrumb.label`, so it differs from the main navigation.
- An ordered list: screen readers announce the number of steps and the position.
- The current page's link has `aria-current="page"`, following the [APG breadcrumb pattern](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/).
- The separator is an empty `::before` chevron drawn with borders: it has no text, so screen readers skip it. It points the other way in right-to-left (`:dir(rtl)`).
- Links are at least 24 px tall (`--parley-size-target-min`).

## Screen readers
- On the landmark: "Breadcrumb, navigation, list, 3 items". On the last link: "Profile, current page, link". Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-breadcrumb-gap`, `--parley-breadcrumb-font-size`, `--parley-breadcrumb-link-color`, `--parley-breadcrumb-item-color-current`, `--parley-breadcrumb-separator-color`

## Messages
| Key | en | Use |
|---|---|---|
| `breadcrumb.label` | `Breadcrumb` | Name of the `<nav>` landmark |

## Tests
- Named landmark with an ordered list; `aria-current` only on the current link; the separator adds no text; Tab order; unsafe hrefs dropped.
- Pass-through on every part; messages from the prop and the provider; parts outside the root throw; axe default, focused and RTL.
