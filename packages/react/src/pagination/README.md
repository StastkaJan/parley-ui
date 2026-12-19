# Pagination

Navigation between the pages of a long list or table. Built on the Zag `pagination` machine.

## When to use
- **Use** when results are split into pages and people need to jump to a specific page or back to one they saw.
- **Don't use** for a feed people only read forward (a "Load more" Button is simpler), or for steps in a process.

## API
`<Pagination count pageSize? page? defaultPage? onPageChange?(page) getHref?(page) messages?>`

| Prop | Type | Notes |
|---|---|---|
| `count` | `number` | Total number of items, not pages. `0` renders nothing |
| `pageSize` | `number` (default `10`) | Items per page; pages = `ceil(count / pageSize)` |
| `page`, `defaultPage`, `onPageChange` | `number`, `number`, `(page: number) => void` | Pages start at 1. `page` undefined means uncontrolled |
| `getHref` | `(page: number) => string` | Renders `<a href>` instead of `<button>`. Only http, https, mailto and relative URLs are kept. Control `page` from the URL |
| `messages` | `MessageOverrides<"pagination">` | |

One component, no parts. One page is shown on each side of the current one, plus the first and the last; the gaps become ellipses. `className`, rest props and `ref` go on the `<nav>`.

## Anatomy
`nav.parley-pagination[data-scope="pagination"][data-part="root"][dir]` > `ul[data-part="list"]` > `li` > `button|a[data-part="prev-trigger"][data-disabled]`, `button|a[data-part="item"][data-selected][aria-current]`, `li[aria-hidden]` > `span[data-part="ellipsis"]`, `button|a[data-part="next-trigger"]`

## Keyboard
| Key | Action |
|---|---|
| Tab / Shift+Tab | Moves through previous, the page numbers and next. A disabled previous or next button is skipped |
| Enter / Space on a button | Goes to that page; focus stays on the pressed button |
| Enter on a link | Follows it (native) |

## Accessibility
- A `navigation` landmark named from `pagination.label`; a list, so screen readers say how many items it has.
- Each page is named from `pagination.page(n)` ("Page 3"), so it is not read as a bare number. The current page has `aria-current="page"`.
- At the ends, previous or next is `disabled` (buttons), or `aria-disabled="true"` without `href` (links), so it can't be activated.
- Ellipses are `aria-hidden`; the visible "…" is CSS content.
- The chevrons point the other way in right-to-left (`:dir(rtl)`); `dir` comes from `ParleyProvider`.
- Buttons are 2rem square (`--parley-size-control-sm`), above the 24 px minimum target.

## Screen readers
- On the current page: "Page 3, current page, button". Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-pagination-gap`, `--parley-pagination-item-size`, `--parley-pagination-radius`, `--parley-pagination-item-bg-current`, `--parley-pagination-item-color-current`

## Messages
| Key | en | Use |
|---|---|---|
| `pagination.label` | `Pagination` | Name of the `<nav>` |
| `pagination.previous` | `Previous page` | Name of the previous button |
| `pagination.next` | `Next page` | Name of the next button |
| `pagination.page` | `(page) => "Page " + page` | Name of each page button; a function, so translations can place the number |

## Tests
- Named nav, named buttons, `aria-current`, ellipsis placement and `aria-hidden`, `pageSize`; `count={0}` renders nothing.
- Keyboard: Tab skips the disabled previous, Enter and Space pick pages, focus stays; previous and next disable at the ends.
- Controlled (also through state) and uncontrolled; links mode with `href` and the disabled-link end; unsafe URLs dropped; RTL `dir`; messages from the prop and the provider; pass-through; axe on first, middle, last page, links and focused.
