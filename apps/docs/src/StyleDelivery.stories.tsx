import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button, ParleyProvider } from "parley-ui"
import styles from "../../../packages/styles/src/index.css?inline"

const meta: Meta = {
  title: "Foundation/Style delivery",
  id: "foundation-style-delivery",
}
export default meta

export const InjectStylesOff: StoryObj = {
  render: () => (
    <ParleyProvider injectStyles={false}>
      <style>{styles}</style>
      <Button>Save</Button>
    </ParleyProvider>
  ),
}
