import { readdirSync } from "node:fs"

const vendor = new URL("./packages/core/src/vendor/zag/", import.meta.url).pathname
const alias = Object.fromEntries(
  readdirSync(vendor, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map(({ name }) => [`@zag-js/${name}`, `${vendor}${name}/src/index.ts`]),
)
alias["@parley-ui/core/utils"] = new URL("./packages/core/src/utils/index.ts", import.meta.url).pathname
alias["@parley-ui/core/messages"] = new URL("./packages/core/src/messages/index.ts", import.meta.url).pathname

const fixture = (name, limit) => ({
  name: `phase 0 probe: ${name} (vendored core, no CSS)`,
  path: `scripts/size-fixtures/${name}.tsx`,
  limit,
  ignore: ["react", "react-dom", "react/jsx-runtime"],
  gzip: true,
  modifyEsbuildConfig: (config) => ({ ...config, alias, jsx: "automatic" }),
})

const component = (name, limit) => ({
  name: `parley-ui: { ${name} }`,
  path: "packages/react/dist/index.js",
  import: `{ ${name} }`,
  limit,
  gzip: true,
  ignore: ["react", "react-dom", "react/jsx-runtime"],
})

export default [
  component("Button", "3 kB"),
  component("Field", "3 kB"),
  component("Input", "3 kB"),
  component("Avatar", "8 kB"),
  component("Dialog", "22 kB"),
  component("AlertDialog", "22 kB"),
  component("Drawer", "36 kB"),
  component("Toaster", "22 kB"),
  component("Popover", "36 kB"),
  component("Tooltip", "36 kB"),
  component("HoverCard", "36 kB"),
  component("Toggle", "3 kB"),
  component("ToggleGroup", "8 kB"),
  component("Separator", "3 kB"),
  component("Kbd", "3 kB"),
  component("VisuallyHidden", "3 kB"),
  component("Badge", "3 kB"),
  component("Textarea", "3 kB"),
  component("PasswordInput", "3 kB"),
  component("NativeSelect", "3 kB"),
  component("Fieldset", "3 kB"),
  component("Card", "3 kB"),
  component("Alert", "3 kB"),
  component("Checkbox", "3 kB"),
  component("CheckboxGroup", "3 kB"),
  component("RadioGroup", "3 kB"),
  component("Switch", "3 kB"),
  component("Spinner", "3 kB"),
  component("Skeleton", "3 kB"),
  component("Menu", "36 kB"),
  component("ContextMenu", "36 kB"),
  component("Combobox", "38 kB"),
  component("Select", "38 kB"),
  component("Breadcrumb", "3 kB"),
  component("Table", "3 kB"),
  component("Pagination", "8 kB"),
  component("Form, ErrorSummary", "3 kB"),
  component("Tabs", "16 kB"),
  component("Accordion", "8 kB"),
  component("Collapsible", "3 kB"),
  component("ScrollArea", "16 kB"),
  component("Progress", "3 kB"),
  component("Meter", "3 kB"),
  component("Slider", "16 kB"),
  component("NumberField", "16 kB"),
  fixture("button", "3 kB"),
  fixture("avatar", "8 kB"),
  fixture("dialog", "22 kB"),
  fixture("combobox", "38 kB"),
  {
    name: "parley-ui: whole package",
    path: "packages/react/dist/index.js",
    limit: "140 kB",
    ignore: ["react", "react-dom"],
    gzip: true,
  },
  { name: "parley-ui: styles.css", path: "packages/react/dist/styles.css", limit: "30 kB", gzip: true },
]
