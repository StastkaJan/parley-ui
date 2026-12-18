#!/usr/bin/env node
// Drift report: what changed upstream in the vendored Zag files between our tag and a newer one.
// Usage: node scripts/upstream-diff.mjs [--to <version>] [--zag <existing checkout with full history>]
// Prints Markdown. Also flags vendored files that differ from upstream at our own tag without a patch.
import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const args = process.argv.slice(2)
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
const vendor = new URL("../packages/core/src/vendor/zag/", import.meta.url).pathname
const upstreamMd = readFileSync(join(vendor, "UPSTREAM.md"), "utf8")
const ours = upstreamMd.match(/Tag: `@zag-js\/core@([^`]+)`/)[1]
const rows = [...upstreamMd.matchAll(/^\| ([^|]+?) \| (packages\/[^|]+?) \| ([^|]+?) \|$/gm)].map((m) => ({
  local: m[1],
  upstream: m[2],
  edits: m[3],
}))

let repo = opt("--zag")
if (!repo) {
  repo = mkdtempSync(join(tmpdir(), "zag-"))
  execFileSync("git", [
    "clone",
    "--quiet",
    "--filter=blob:none",
    "--no-checkout",
    "https://github.com/chakra-ui/zag.git",
    repo,
  ])
}
const git = (...a) =>
  execFileSync("git", ["-C", repo, "-c", "gc.auto=0", ...a], { encoding: "utf8", maxBuffer: 1 << 28 }).trim()

const versions = git("tag", "--list", "@zag-js/core@*")
  .split("\n")
  .map((t) => t.replace("@zag-js/core@", ""))
  .filter((v) => /^\d+\.\d+\.\d+$/.test(v))
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
const to = opt("--to") ?? versions.at(-1)
const fromRef = `@zag-js/core@${ours}`
const toRef = `@zag-js/core@${to}`

const out = [`# Zag drift report`, "", `Vendored: **${ours}**. Compared with: **${to}**.`, ""]

const unexpected = rows
  .filter((r) => r.edits === "none")
  .filter((r) => {
    const local = readFileSync(join(vendor, r.local), "utf8")
    try {
      return git("show", `${fromRef}:${r.upstream}`) !== local.trim()
    } catch {
      return true
    }
  })
out.push("## Local files that differ from our tag without a recorded patch", "")
out.push(unexpected.length ? unexpected.map((r) => `- ${r.local}`).join("\n") : "None.", "")

if (to === ours) {
  out.push("Already on the latest tag.")
} else {
  const paths = [...new Set(rows.map((r) => r.upstream.split("/").slice(0, 3).join("/")))]
  const stat = git("diff", "--stat=200", fromRef, toRef, "--", ...paths)
  const log = git("log", "--oneline", "--no-merges", `${fromRef}..${toRef}`, "--", ...paths)
  out.push("## Changed upstream files in the vendored packages", "", "```", stat || "(none)", "```", "")
  out.push("## Commits touching them", "", "```", log || "(none)", "```", "")
  const changesets = git(
    "diff",
    "--name-only",
    fromRef,
    toRef,
    "--",
    ...paths.map((p) => `${p}/CHANGELOG.md`),
  )
  out.push(
    "## Changelogs to read",
    "",
    changesets
      ? changesets
          .split("\n")
          .map((f) => `- ${f}`)
          .join("\n")
      : "None.",
    "",
  )
}
console.log(out.join("\n"))
if (unexpected.length) process.exitCode = 1
