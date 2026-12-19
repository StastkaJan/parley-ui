import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Dialog,
  Menu,
  ParleyProvider,
  Popover,
  Toaster,
  ToggleGroup,
  useControllableState,
  useMessages,
  type Messages,
  type Tone,
} from "parley-ui"

export function App() {
  const [open, setOpen] = useControllableState({ defaultValue: false })
  const m: Messages["dialog"] = useMessages("dialog")
  return (
    <ParleyProvider locale="cs-CZ">
      <button type="button" onClick={() => setOpen(!open)}>
        {m.close}
      </button>
    </ParleyProvider>
  )
}

interface WrapperProps {
  invalid?: boolean | undefined
  open?: boolean | undefined
  placement?: "top" | "bottom" | undefined
  label?: string | undefined
  closeText?: string | undefined
}

export function Wrapper({ invalid, open, placement, label, closeText }: WrapperProps) {
  return (
    <>
      <Checkbox label="Subscribe" invalid={invalid} />
      <Dialog.Root open={open}>
        <Dialog.Trigger>Open</Dialog.Trigger>
        <Dialog.CloseButton messages={{ close: closeText }} />
      </Dialog.Root>
      <Button iconOnly aria-labelledby="save-label" aria-label={label}>
        ✓
      </Button>
      <ToggleGroup.Root aria-labelledby="format-label" aria-label={label}>
        <ToggleGroup.Item value="bold">B</ToggleGroup.Item>
      </ToggleGroup.Root>
      <ParleyProvider messages={{ dialog: { close: closeText } }} />
      <Popover.Root placement={placement}>
        <Popover.Trigger>More</Popover.Trigger>
      </Popover.Root>
    </>
  )
}

const handMade = {
  create: () => "",
  success: () => "",
  error: () => "",
  warning: () => "",
  info: () => "",
  loading: () => "",
  update: () => {},
  dismiss: () => {},
}

export function HandMadeStore() {
  // @ts-expect-error only createToaster makes a ToasterStore
  return <Toaster toaster={handMade} />
}

export function MenuTones() {
  return (
    <Menu.Root>
      <Menu.Trigger>Actions</Menu.Trigger>
      <Menu.Content>
        <Menu.Item value="delete" tone="danger">
          Delete
        </Menu.Item>
        {/* @ts-expect-error Menu.Item takes neutral and danger only */}
        <Menu.Item value="star" tone="primary">
          Star
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  )
}

export function UnsupportedTones() {
  return (
    <>
      <Alert.Root tone="info">Saved</Alert.Root>
      {/* @ts-expect-error Alert has no primary tone */}
      <Alert.Root tone="primary">Saved</Alert.Root>
      <Badge tone="warning">Beta</Badge>
      {/* @ts-expect-error Badge has no info tone */}
      <Badge tone="info">Beta</Badge>
      <Button tone="success">Save</Button>
      {/* @ts-expect-error Button has no warning tone */}
      <Button tone="warning">Save</Button>
    </>
  )
}

export const tones: Tone[] = ["neutral", "primary", "info", "success", "warning", "danger"]
