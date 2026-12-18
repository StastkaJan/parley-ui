import { readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { defineConfig } from "tsdown"

const vendor = fileURLToPath(new URL("../core/src/vendor/zag", import.meta.url))

export default defineConfig({
  entry: { index: "src/index.ts" },
  format: "esm",
  platform: "browser",
  target: "es2023",
  outDir: "dist",
  clean: true,
  sourcemap: true,
  unbundle: false,
  tsconfig: "../../tsconfig.json",
  dts: { tsconfig: "../../tsconfig.json" },
  external: [
    /^react($|\/)/,
    /^react-dom($|\/)/,
    "@floating-ui/dom",
    "@internationalized/number",
    "proxy-compare",
  ],
  noExternal: [/^@zag-js\//, /^@parley-ui\//],
  alias: Object.fromEntries(
    readdirSync(vendor, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map(({ name }) => [`@zag-js/${name}`, `${vendor}/${name}/src/index.ts`]),
  ),
  banner: { js: '"use client";' },
})
