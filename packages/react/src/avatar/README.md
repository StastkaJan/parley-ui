# Avatar

A user image with a fallback (initials or an icon) shown while it loads or when it fails. Built on the Zag `avatar` machine.

## When to use
- **Use** to represent a person or an organisation next to their content.
- **Don't use** for decorative images or product photos; use `<img>`.

## API
`<Avatar.Root size? shape? onStatusChange?>` > `<Avatar.Image src alt>`, `<Avatar.Fallback>`

| Part | Props | Notes |
|---|---|---|
| `Avatar.Root` | `size?: "sm" \| "md" \| "lg"` (`"md"`), `shape?: "circle" \| "square"` (`"circle"`), `onStatusChange?(status: "loaded" \| "error")` | `span` |
| `Avatar.Image` | `src: string`, `alt: string` | Hidden until loaded. `alt=""` when the name is already shown next to it |
| `Avatar.Fallback` | children | Shown while loading and on error. An icon-only fallback needs `aria-label` |

Every part accepts `className`, rest props and `ref`; consumer event handlers are merged with the machine's. An `id` on the Root or Image is passed to the machine, which finds those elements by id. Nothing visible depends on the Image id today (Zag uses it only to re-check an already-loaded image); it is passed so the wiring stays right if Zag starts relying on it.

## Anatomy
`span.parley-avatar[data-scope="avatar"][data-part="root"][data-size][data-shape]` > `img[data-part="image"][data-state="visible|hidden"]`, `span[data-part="fallback"][data-state="visible|hidden"]`

## Keyboard
Not interactive.

## Accessibility
- The image's `alt` is the name. While the image is hidden, the fallback text is read instead, so initials are read letter by letter; prefer the full name in `alt` and show the name as text next to the avatar where it matters.

## Screen readers
- Loaded: "<alt>, image". Fallback: its text. Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-avatar-size`, `--parley-avatar-radius`, `--parley-avatar-bg`, `--parley-avatar-text`

## Messages
None.

## Tests
- Fallback while loading, image after load, fallback stays on error; `onStatusChange`; with consumer ids on Root and Image, removing the image shows the fallback again.
- Anatomy and pass-through; parts outside the root throw; axe in loading, loaded and error.
