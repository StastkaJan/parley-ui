#!/usr/bin/env node
// Writes THIRD_PARTY_NOTICES.md into a package folder: the licences of code bundled into it.
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const pkgDir = process.argv[2]
if (!pkgDir) throw new Error("usage: notices.mjs <packageDir>")
const zag = new URL("../packages/core/src/vendor/zag/", import.meta.url).pathname
const upstream = readFileSync(join(zag, "UPSTREAM.md"), "utf8")
const tag = upstream.match(/Tag: `([^`]+)`/)?.[1]
const commit = upstream.match(/Commit: `([^`]+)`/)?.[1]

const text = [
  "# Third-party notices",
  "",
  "parley-ui bundles code from the projects below. Their licences follow.",
  "",
  `## Zag.js (${tag}, commit ${commit})`,
  "",
  "https://github.com/chakra-ui/zag",
  "",
  "```",
  readFileSync(join(zag, "LICENSE"), "utf8").trim(),
  "```",
  "",
]
writeFileSync(join(pkgDir, "THIRD_PARTY_NOTICES.md"), text.join("\n"))
