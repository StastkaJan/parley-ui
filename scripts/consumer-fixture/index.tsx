import {
  Checkbox,
  Dialog,
  ParleyProvider,
  Popover,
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
}

export function Wrapper({ invalid, open, placement }: WrapperProps) {
  return (
    <>
      <Checkbox label="Subscribe" invalid={invalid} />
      <Dialog.Root open={open}>
        <Dialog.Trigger>Open</Dialog.Trigger>
      </Dialog.Root>
      <Popover.Root placement={placement}>
        <Popover.Trigger>More</Popover.Trigger>
      </Popover.Root>
    </>
  )
}
