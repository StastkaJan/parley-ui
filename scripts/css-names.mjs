#!/usr/bin/env node
import { execFileSync } from "node:child_process"
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"

const root = new URL("../", import.meta.url).pathname
const read = (path) => readFileSync(join(root, path), "utf8")

const tokens = new Set(
  [...read("packages/styles/src/tokens.css").matchAll(/(--parley-[a-z0-9-]+)\s*:/g)].map((m) => m[1]),
)

const components = readdirSync(join(root, "packages/styles/src"))
  .filter((file) => file.endsWith(".css") && !["tokens.css", "base.css", "index.css"].includes(file))
  .map((file) => file.slice(0, -".css".length))
  .sort((a, b) => b.length - a.length)

const parts = {
  accordion: ["trigger"],
  alert: ["icon", "title"],
  breadcrumb: ["item", "link", "separator"],
  card: ["description", "title"],
  checkbox: ["mark"],
  combobox: ["icon", "item", "list"],
  dialog: ["backdrop"],
  drawer: ["backdrop"],
  field: ["description", "error", "label"],
  fieldset: ["description", "error", "legend"],
  form: ["error-summary", "error-summary-link"],
  menu: ["item"],
  meter: ["fill", "track"],
  "native-select": ["chevron"],
  "number-field": ["button"],
  pagination: ["item"],
  "password-input": ["toggle"],
  progress: ["fill", "track"],
  "radio-group": ["item", "item-dot"],
  "scroll-area": ["scrollbar", "thumb"],
  select: ["item", "list"],
  skeleton: ["highlight"],
  slider: ["fill", "thumb", "track"],
  spinner: ["track"],
  switch: ["thumb", "track"],
  table: ["cell", "head", "stripe"],
  tabs: ["indicator", "tab"],
}

const properties = [
  "bg",
  "color",
  "border",
  "border-color",
  "border-width",
  "border-block-end-width",
  "radius",
  "shadow",
  "font-size",
  "font-weight",
  "size",
  "min-size",
  "width",
  "min-width",
  "max-width",
  "height",
  "max-height",
  "length",
  "gap",
  "indent",
  "padding",
  "padding-block",
  "padding-inline",
  "duration",
  "thickness",
].sort((a, b) => b.split("-").length - a.split("-").length)

const states = [
  ...["checked", "pressed", "selected", "current", "expanded", "disabled", "invalid"],
  ...["highlighted", "dragging"],
  ...["hover", "focus"],
  ...["primary", "neutral", "info", "success", "warning", "danger"],
]

function check(name) {
  const rest = name.slice("--parley-".length)
  if (tokens.has(name)) return undefined
  const component = components.find((c) => rest === c || rest.startsWith(`${c}-`))
  if (!component) return "no component prefix"
  const words = rest
    .slice(component.length + 1)
    .split("-")
    .filter(Boolean)
  if (words.length > 1 && states.includes(words.at(-1))) words.pop()
  const property = properties.find((p) => words.slice(-p.split("-").length).join("-") === p)
  if (!property) return `no property word (${properties.join(", ")}) before the optional state`
  const part = words.slice(0, words.length - property.split("-").length).join("-")
  if (part && !(parts[component] ?? []).includes(part))
    return `"${part}" is not a ${component} part (${(parts[component] ?? []).join(", ") || "none"})`
  return undefined
}

const unbuiltTierDDrafts = ["src/", "docs/chat-module.md"]

const files = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "*.css", "*.md", "*.mdx", "*.ts", "*.tsx"],
  { cwd: root, encoding: "utf8" },
)
  .split("\n")
  .filter(
    (f) =>
      f &&
      !unbuiltTierDDrafts.some((draft) => f.startsWith(draft)) &&
      !f.includes("/vendor/") &&
      !f.includes("/styles/generated/"),
  )

const problems = new Set()
for (const file of files) {
  for (const [, name] of read(file).matchAll(/(--parley-[a-z0-9-]*[a-z0-9])(?![a-z0-9-]*(?:\*|-<))/g)) {
    const problem = check(name)
    if (problem) problems.add(`${file}: ${name}: ${problem}`)
  }
}

const css = files
  .filter((f) => f.startsWith("packages/styles/src/") && f.endsWith(".css"))
  .map((f) => [f, read(f)])
const defined = new Set(
  css.flatMap(([, text]) => [...text.matchAll(/(--parley-[a-z0-9-]+)\s*:/g)].map((m) => m[1])),
)
for (const [file, text] of css) {
  for (const [, name] of text.matchAll(/var\(\s*(--parley-[a-z0-9-]+)\s*\)/g)) {
    if (!defined.has(name)) problems.add(`${file}: var(${name}) has no definition and no fallback`)
  }
}

for (const problem of problems) console.error(problem)
if (problems.size) process.exit(1)
