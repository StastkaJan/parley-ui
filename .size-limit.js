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
  component("Button", "4.5 kB"),
  component("Field", "4.5 kB"),
  component("Input", "4.5 kB"),
  component("Avatar", "11 kB"),
  component("Dialog", "26 kB"),
  component("AlertDialog", "26 kB"),
  component("Drawer", "40 kB"),
  component("Toaster", "26 kB"),
  component("Popover", "40 kB"),
  component("Tooltip", "40 kB"),
  component("HoverCard", "40 kB"),
  component("Toggle", "4.5 kB"),
  component("ToggleGroup", "11 kB"),
  component("Separator", "4.5 kB"),
  component("Kbd", "4.5 kB"),
  component("VisuallyHidden", "4.5 kB"),
  component("Badge", "4.5 kB"),
  component("Textarea", "4.5 kB"),
  component("PasswordInput", "4.5 kB"),
  component("NativeSelect", "4.5 kB"),
  component("Fieldset", "4.5 kB"),
  component("Card", "4.5 kB"),
  component("Alert", "4.5 kB"),
  component("Checkbox", "4.5 kB"),
  component("CheckboxGroup", "4.5 kB"),
  component("RadioGroup", "4.5 kB"),
  component("Switch", "4.5 kB"),
  component("Spinner", "4.5 kB"),
  component("Skeleton", "4.5 kB"),
  component("Menu", "40 kB"),
  component("Combobox", "41 kB"),
  component("Select", "41 kB"),
  component("Breadcrumb", "4.5 kB"),
  component("Table", "4.5 kB"),
  component("Pagination", "11 kB"),
  component("Form, ErrorSummary", "4.5 kB"),
  component("Tabs", "19 kB"),
  component("Accordion", "11 kB"),
  component("Collapsible", "4.5 kB"),
  component("ScrollArea", "19 kB"),
  component("Progress", "4.5 kB"),
  component("Meter", "4.5 kB"),
  component("Slider", "19 kB"),
  component("NumberField", "19 kB"),
  fixture("button", "3 kB"),
  fixture("avatar", "8 kB"),
  fixture("dialog", "22 kB"),
  fixture("combobox", "38 kB"),
  {
    name: "parley-ui: whole package",
    path: "packages/react/dist/index.js",
    limit: "160 kB",
    ignore: ["react", "react-dom"],
    gzip: true,
  },
  { name: "parley-ui: styles.css", path: "packages/react/dist/styles.css", limit: "30 kB", gzip: true },
]
