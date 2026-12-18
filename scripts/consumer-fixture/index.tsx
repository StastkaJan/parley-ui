import { ParleyProvider, useControllableState, useMessages, type Messages } from "parley-ui"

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
