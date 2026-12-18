#!/usr/bin/env node
// Every file in vendor/zag has an UPSTREAM.md row, every row has a file, and the Zag LICENSE is there.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const dir = new URL("../packages/core/src/vendor/zag/", import.meta.url).pathname
const problems = []
if (!existsSync(join(dir, "LICENSE"))) problems.push("LICENSE is missing")

const rows = new Set(
  readFileSync(join(dir, "UPSTREAM.md"), "utf8")
    .split("\n")
    .map((line) => line.match(/^\| ([^|]+?) \| packages\//)?.[1])
    .filter(Boolean),
)
const files = new Set()
const walk = (path) => {
  if (statSync(path).isDirectory()) return readdirSync(path).forEach((f) => walk(join(path, f)))
  files.add(relative(dir, path))
}
walk(dir)
files.delete("UPSTREAM.md")
files.delete("LICENSE")

for (const f of files) if (!rows.has(f)) problems.push(`no UPSTREAM.md row: ${f}`)
for (const r of rows) if (!files.has(r)) problems.push(`UPSTREAM.md lists a missing file: ${r}`)

if (problems.length) {
  console.error(problems.join("\n"))
  process.exit(1)
}
console.log(`vendor ok: ${files.size} files, all listed in UPSTREAM.md`)
