#!/usr/bin/env node
// Type-checks a consumer project against the built package with the minimum and the latest TypeScript.
import { execFileSync } from "node:child_process"
import { mkdirSync, symlinkSync, existsSync } from "node:fs"

export const MIN = "5.9"
const fixture = new URL("./consumer-fixture/", import.meta.url).pathname
const link = `${fixture}node_modules/parley-ui`
if (!existsSync(link)) {
  mkdirSync(`${fixture}node_modules`, { recursive: true })
  symlinkSync("../../../packages/react", link)
}
for (const version of [MIN, "latest"]) {
  console.log(`typescript@${version}`)
  execFileSync("npx", ["-y", "-p", `typescript@${version}`, "tsc", "-p", fixture], { stdio: "inherit" })
}
