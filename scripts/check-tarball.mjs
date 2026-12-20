#!/usr/bin/env node
// The published tarball must carry the licences: ours and the bundled third-party notices.
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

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
const dist = [...paths]
  .filter((p) => p.startsWith("dist/") && /\.(js|d\.ts)$/.test(p))
  .map((p) => readFileSync(p, "utf8"))
  .join("\n")
const { dependencies = {}, peerDependencies = {} } = JSON.parse(readFileSync("package.json", "utf8"))
const imported = new Set(
  [...dist.matchAll(/(?:from|import)\s*\(?\s*["']([^"'./][^"']*)["']/g)].map(([, spec]) =>
    spec
      .split("/")
      .slice(0, spec.startsWith("@") ? 2 : 1)
      .join("/"),
  ),
)
const unused = Object.keys(dependencies).filter((dep) => !imported.has(dep))
const undeclared = [...imported].filter((dep) => !(dep in dependencies) && !(dep in peerDependencies))
if (unused.length || undeclared.length) {
  if (unused.length) console.error(`dependencies nothing in dist imports: ${unused.join(", ")}`)
  if (undeclared.length) console.error(`imported in dist but not a dependency: ${undeclared.join(", ")}`)
  process.exit(1)
}
console.log(`tarball ok: ${paths.size} files`)
