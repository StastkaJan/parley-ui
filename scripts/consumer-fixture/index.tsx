import {
  Button,
  Checkbox,
  Dialog,
  ParleyProvider,
  Popover,
  Toaster,
  ToggleGroup,
  useControllableState,
  useMessages,
  type Messages,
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
