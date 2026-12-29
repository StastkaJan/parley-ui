import "../../../packages/styles/src/index.css"
import "./preview.css"
import type { Decorator, Preview } from "@storybook/react-vite"
import { cs, ParleyProvider } from "parley-ui"

const withParley: Decorator = (Story, { globals }) => {
  const dir = globals.dir === "rtl" ? "rtl" : "ltr"
  // Portaled overlays render into <body>, so scheme, direction and language go on <html>.
  const html = document.documentElement
  html.dataset.parleyColorScheme = globals.scheme
  html.dir = dir
  html.lang = globals.locale
  return (
    <ParleyProvider dir={dir} locale={globals.locale} messages={globals.locale === "cs" ? cs : undefined}>
      <Story />
    </ParleyProvider>
  )
}

const preview: Preview = {
  decorators: [withParley],
  globalTypes: {
    scheme: {
      description: "Colour scheme",
      toolbar: { title: "Scheme", items: ["light", "dark"], dynamicTitle: true },
    },
    dir: {
      description: "Text direction",
      toolbar: { title: "Direction", items: ["ltr", "rtl"], dynamicTitle: true },
    },
    locale: {
      description: "Messages locale",
      toolbar: { title: "Locale", items: ["en", "cs"], dynamicTitle: true },
    },
  },
  initialGlobals: { scheme: "light", dir: "ltr", locale: "en" },
  parameters: {
    a11y: { test: "error" },
    controls: { expanded: true },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Guides",
          "Actions",
          "Forms",
          "Overlays",
          "Feedback",
          "Navigation",
          "Layout",
          "Data display",
          "Utilities",
          "Foundation",
        ],
      },
    },
  },
}

export default preview
