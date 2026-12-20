import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { useLayoutEffect, useState } from "react"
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

function DoubleStep(props: { onChange?: (v: number) => void }) {
  const [count, setCount] = useControllableState({ defaultValue: 0, onChange: props.onChange })
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setCount((c) => c + 1)
          setCount((c) => c + 1)
        }}
      >
        {count}
      </button>
      <button type="button" onClick={() => setCount(count)}>
        same
      </button>
    </>
  )
}

function Clamp({ value, set }: { value: number; set: (v: number) => void }) {
  useLayoutEffect(() => {
    if (value > 5) set(5)
  })
  return null
}

function ClampedOwner(props: { value: number; onChange: (v: number) => void }) {
  const [count, setCount] = useControllableState({
    value: props.value,
    defaultValue: 0,
    onChange: props.onChange,
  })
  return (
    <>
      <button type="button" onClick={() => setCount(6)}>
        {count}
      </button>
      <Clamp value={count} set={setCount} />
    </>
  )
}

describe("useControllableState", () => {
  test("controlled: a child's layout effect sees the value of the current render", async () => {
    const calls: number[] = []
    function Parent() {
      const [value, setValue] = useState(5)
      return (
        <ClampedOwner
          value={value}
          onChange={(v) => {
            calls.push(v)
            setValue(v)
          }}
        />
      )
    }
    render(<Parent />)
    await userEvent.click(screen.getByRole("button"))
    expect(calls).toEqual([6, 5])
    expect(screen.getByRole("button").textContent).toBe("5")
  })

  test("functional updates in one handler build on each other", async () => {
    const onChange = vi.fn()
    render(<DoubleStep onChange={onChange} />)
    await userEvent.click(screen.getByRole("button", { name: "0" }))
    expect(screen.getByRole("button", { name: "2" })).toBeTruthy()
    expect(onChange.mock.calls).toEqual([[1], [2]])
  })

  test("setting the current value does not report a change", async () => {
    const onChange = vi.fn()
    render(<DoubleStep onChange={onChange} />)
    await userEvent.click(screen.getByRole("button", { name: "same" }))
    expect(onChange).not.toHaveBeenCalled()
  })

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
    rerender(<Counter defaultValue={0} />)
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining("controlled to uncontrolled"))
    expect(warn).toHaveBeenCalledTimes(2)
    warn.mockRestore()
  })
})
