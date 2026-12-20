import { fileURLToPath } from "node:url"
import type { Alias } from "vite"

const root = fileURLToPath(new URL(".", import.meta.url))

/** `@zag-js/*` imports resolve to the vendored copy; `parley-ui` to the React source. */
export const aliases: Alias[] = [
  { find: /^@zag-js\/([^/]+)$/, replacement: `${root}packages/core/src/vendor/zag/$1/src/index.ts` },
  { find: /^@parley-ui\/core\/([a-z]+)$/, replacement: `${root}packages/core/src/$1/index.ts` },
  { find: /^parley-ui$/, replacement: `${root}packages/react/src/index.ts` },
]
