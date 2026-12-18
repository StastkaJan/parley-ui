import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { useControllableState } from "."

function Counter(props: { value?: number; defaultValue?: number; onChange?: (v: number) => void }) {
  const [count, setCount] = useControllableState({
    value: props.value,
    defaultValue: props.defaultValue ?? 0,
    onChange: props.onChange,
  })
  return (
    <button type="button" onClick={() => setCount((c) => c + 1)}>
      {count}
    </button>
  )
}

describe("useControllableState", () => {
  test("uncontrolled: keeps its own state and reports each change once", async () => {
    const onChange = vi.fn()
    render(<Counter defaultValue={1} onChange={onChange} />)
    await userEvent.click(screen.getByRole("button"))
    expect(screen.getByRole("button").textContent).toBe("2")
    expect(onChange).toHaveBeenCalledExactlyOnceWith(2)
  })

  test("controlled: shows the prop and only reports", async () => {
    const onChange = vi.fn()
    const { rerender } = render(<Counter value={5} onChange={onChange} />)
    await userEvent.click(screen.getByRole("button"))
    expect(screen.getByRole("button").textContent).toBe("5")
    expect(onChange).toHaveBeenCalledExactlyOnceWith(6)
    rerender(<Counter value={6} onChange={onChange} />)
    expect(screen.getByRole("button").textContent).toBe("6")
  })

  test("warns when switching between controlled and uncontrolled", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const { rerender } = render(<Counter defaultValue={0} />)
    rerender(<Counter value={3} />)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("uncontrolled to controlled"))
    warn.mockRestore()
  })
})
