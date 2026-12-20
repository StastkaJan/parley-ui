import type { StorybookConfig } from "@storybook/react-vite"
import { aliases } from "../../../vite.shared.ts"

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.tsx", "../../../packages/react/src/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  typescript: { reactDocgen: "react-docgen-typescript" },
  viteFinal: (config) => ({
    ...config,
    resolve: { ...config.resolve, alias: [...aliases, ...((config.resolve?.alias as []) ?? [])] },
  }),
}

export default config
