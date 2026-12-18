#!/usr/bin/env node
// Visual diffs run only inside the pinned Playwright image, so fonts and rendering match CI.
// Usage: pnpm test:visual [--update]
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

const root = new URL("..", import.meta.url).pathname
const { devDependencies } = JSON.parse(readFileSync(`${root}package.json`, "utf8"))
const image = `mcr.microsoft.com/playwright:v${devDependencies["@playwright/test"]}-noble`
const update = process.argv.includes("--update") ? ["--update-snapshots"] : []

execFileSync("pnpm", ["build-storybook"], { cwd: root, stdio: "inherit" })
execFileSync(
  "docker",
  [
    "run",
    "--rm",
    "--ipc=host",
    "--user",
    `${process.getuid()}:${process.getgid()}`,
    "-e",
    "STORYBOOK_BUILT=1",
    "-e",
    "CI=1",
    "-e",
    "HOME=/tmp",
    "-v",
    `${root}:/work`,
    "-w",
    "/work",
    image,
    "npx",
    "playwright",
    "test",
    "--project=visual",
    ...update,
  ],
  { stdio: "inherit" },
)
