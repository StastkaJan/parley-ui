#!/usr/bin/env node
// The published tarball must carry the licences: ours and the bundled third-party notices.
import { execFileSync } from "node:child_process"

const [{ files }] = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json"], { encoding: "utf8" }))
const paths = new Set(files.map((f) => f.path))
const missing = [
  "LICENSE",
  "THIRD_PARTY_NOTICES.md",
  "README.md",
  "dist/index.js",
  "dist/index.d.ts",
  "dist/styles.css",
].filter((p) => !paths.has(p))
if (missing.length) {
  console.error(`missing from the npm tarball: ${missing.join(", ")}`)
  process.exit(1)
}
console.log(`tarball ok: ${paths.size} files`)
