#!/usr/bin/env node
// Bundles packages/styles into <outDir>/styles.css (everything) and <outDir>/css/<name>.css (one per file).
import { mkdirSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { bundle } from "lightningcss"

const outDir = process.argv[2]
if (!outDir) throw new Error("usage: build-css.mjs <outDir>")
const src = new URL("../packages/styles/src/", import.meta.url).pathname

const LAYERS = "@layer parley.base, parley.components;\n\n"
const build = (file) => LAYERS + bundle({ filename: join(src, file), minify: false }).code

mkdirSync(join(outDir, "css"), { recursive: true })
writeFileSync(join(outDir, "styles.css"), build("index.css"))
for (const file of readdirSync(src).filter((f) => f.endsWith(".css") && f !== "index.css")) {
  writeFileSync(join(outDir, "css", file), build(file))
}
