import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test, vi } from "vitest"
import { Checkbox } from "../checkbox"
import { Field } from "../field"
import { Input } from "../input"
import { NativeSelect } from "../native-select"
import { PasswordInput } from "../password-input"
import { RadioGroup } from "../radio-group"
import { Switch } from "../switch"
import { expectNoAxeViolations } from "../test/axe"
import { Fieldset } from "."

function Example(props: { invalid?: boolean; disabled?: boolean }) {
  return (
    <Fieldset.Root {...props}>
      <Fieldset.Legend>Delivery address</Fieldset.Legend>
      <Fieldset.Description>We deliver within Czechia only.</Fieldset.Description>
      <Field.Root>
        <Field.Label>Street</Field.Label>
        <Input />
      </Field.Root>
      <Field.Root>
        <Field.Label>City</Field.Label>
        <Input />
      </Field.Root>
      <Fieldset.Error>Enter a full address.</Fieldset.Error>
    </Fieldset.Root>
  )
}

function Controls({ disabled }: { disabled: boolean }) {
  return (
    <>
      <Checkbox label="Gift wrap" disabled={disabled} />
      <Switch label="Express" disabled={disabled} />
      <RadioGroup.Root legend="Speed" disabled={disabled}>
        <RadioGroup.Item value="fast" label="Fast" />
      </RadioGroup.Root>
      <NativeSelect aria-label="Country" disabled={disabled}>
        <option>Czechia</option>
      </NativeSelect>
      <PasswordInput aria-label="Password" disabled={disabled} />
    </>
  )
}

const wrappers =
  ".parley-checkbox, .parley-switch, .parley-radio, .parley-native-select, .parley-password-input"
const looks = (root: HTMLElement) =>
  [...root.querySelectorAll(wrappers)].map((el) => {
    const style = getComputedStyle(el)
    return `${el.className} ${style.opacity} ${style.cursor}`
  })

describe("Fieldset", () => {
  test("a group named by its legend and described by its description", () => {
    render(<Example />)
    const group = screen.getByRole("group", { name: "Delivery address" })
    expect(group.tagName).toBe("FIELDSET")
    expect(group).toHaveAccessibleDescription("We deliver within Czechia only.")
    expect(screen.queryByText("Enter a full address.")).toBeNull()
  })

  test("invalid: shows the error and adds it to the description", () => {
    render(<Example invalid />)
    const group = screen.getByRole("group", { name: "Delivery address" })
    expect(group.dataset.invalid).toBe("true")
    expect(group).toHaveAccessibleDescription("We deliver within Czechia only. Enter a full address.")
  })

  test("describedby only lists parts that exist; an explicit one wins", () => {
    const { rerender } = render(
      <Fieldset.Root>
        <Fieldset.Legend>Contact</Fieldset.Legend>
      </Fieldset.Root>,
    )
    expect(screen.getByRole("group").getAttribute("aria-describedby")).toBeNull()
    rerender(
      <Fieldset.Root aria-describedby="own">
        <Fieldset.Legend>Contact</Fieldset.Legend>
        <Fieldset.Description>Hint</Fieldset.Description>
      </Fieldset.Root>,
    )
    expect(screen.getByRole("group").getAttribute("aria-describedby")).toBe("own")
  })

  test("keyboard: Tab walks the controls inside; disabled takes them out", async () => {
    const { rerender } = render(<Example />)
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Street" }))
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "City" }))
    rerender(<Example disabled />)
    expect(screen.getByRole("textbox", { name: "Street" })).toBeDisabled()
    expect(screen.getByRole("textbox", { name: "City" })).toBeDisabled()
    expect(screen.getByRole("group").dataset.disabled).toBe("true")
    document.body.focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(document.body)
  })

  test("parts outside Fieldset.Root throw a clear error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Fieldset.Legend>x</Fieldset.Legend>)).toThrow(
      "Fieldset.Legend must be used inside Fieldset.Root",
    )
    expect(() => render(<Fieldset.Description>x</Fieldset.Description>)).toThrow(
      "Fieldset.Description must be used inside Fieldset.Root",
    )
    expect(() => render(<Fieldset.Error>x</Fieldset.Error>)).toThrow(
      "Fieldset.Error must be used inside Fieldset.Root",
    )
    error.mockRestore()
  })

  test("pass-through on every part", () => {
    const ref = createRef<HTMLFieldSetElement>()
    render(
      <Fieldset.Root ref={ref} className="r" data-testid="root" invalid>
        <Fieldset.Legend className="l">Contact</Fieldset.Legend>
        <Fieldset.Description className="d">Hint</Fieldset.Description>
        <Fieldset.Error className="e">Bad</Fieldset.Error>
      </Fieldset.Root>,
    )
    expect(ref.current).toBe(screen.getByTestId("root"))
    expect(ref.current?.className).toBe("parley-fieldset r")
    expect(screen.getByText("Contact").className).toBe("parley-fieldset-legend l")
    expect(screen.getByText("Hint").className).toBe("parley-fieldset-description d")
    expect(screen.getByText("Bad").className).toBe("parley-fieldset-error e")
  })

  test("axe: default, invalid, disabled", async () => {
    const { rerender } = render(<Example />)
    await expectNoAxeViolations()
    rerender(<Example invalid />)
    await expectNoAxeViolations()
    rerender(<Example disabled />)
    await expectNoAxeViolations()
  })

  test("controls disabled by a disabled fieldset look like controls with their own disabled", () => {
    render(
      <>
        <div data-testid="own">
          <Controls disabled />
        </div>
        <div data-testid="enabled">
          <Controls disabled={false} />
        </div>
        <Fieldset.Root disabled data-testid="inherited">
          <Fieldset.Legend>Shipping</Fieldset.Legend>
          <Controls disabled={false} />
        </Fieldset.Root>
      </>,
    )
    const own = looks(screen.getByTestId("own"))
    expect(own).toHaveLength(5)
    expect(looks(screen.getByTestId("enabled"))).not.toEqual(own)
    expect(looks(screen.getByTestId("inherited"))).toEqual(own)
  })
})
