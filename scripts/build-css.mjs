#!/usr/bin/env node
// build-css.mjs <outDir>: <outDir>/styles.css (everything) and <outDir>/css/<name>.css (one per file).
// build-css.mjs --modules: packages/react/src/styles/generated/<name>.ts, the minified strings components inject.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { bundle } from "lightningcss"

const src = new URL("../packages/styles/src/", import.meta.url).pathname
const files = readdirSync(src).filter((f) => f.endsWith(".css") && f !== "index.css")

const LAYERS = "@layer parley.base, parley.components;\n\n"
const css = (file, minify) => bundle({ filename: join(src, file), minify }).code.toString()

if (process.argv[2] === "--modules") {
  const outDir = new URL("../packages/react/src/styles/generated/", import.meta.url).pathname
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })
  const write = (name, text) =>
    writeFileSync(join(outDir, `${name}.ts`), `export default ${JSON.stringify(text)}\n`)
  const layers = "@layer parley.base,parley.components;"
  write("base", layers + css("base.css", true) + css("tokens.css", true))
  for (const file of files.filter((f) => f !== "base.css" && f !== "tokens.css")) {
    write(file.slice(0, -".css".length), layers + css(file, true))
  }
} else {
  const outDir = process.argv[2]
  if (!outDir) throw new Error("usage: build-css.mjs <outDir> | --modules")
  mkdirSync(join(outDir, "css"), { recursive: true })
  writeFileSync(join(outDir, "styles.css"), LAYERS + css("index.css", false))
  for (const file of files) writeFileSync(join(outDir, "css", file), LAYERS + css(file, false))
}
