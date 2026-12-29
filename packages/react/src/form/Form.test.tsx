import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, StrictMode, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { Button } from "../button"
import { Checkbox } from "../checkbox"
import { CheckboxGroup, type CheckboxGroupProps } from "../checkbox-group"
import { Combobox } from "../combobox"
import { Field } from "../field"
import { Input } from "../input"
import { NumberField } from "../number-field"
import { ParleyProvider } from "../provider"
import { RadioGroup, type RadioGroupRootProps } from "../radio-group"
import { expectNoAxeViolations } from "../test/axe"
import { ErrorSummary, Form, type FormProps } from "."

function Signup({ summary = true, ...props }: FormProps & { summary?: boolean }) {
  return (
    <Form {...props}>
      {summary && <ErrorSummary />}
      <Field.Root required>
        <Field.Label>Name</Field.Label>
        <Input name="name" />
        <Field.Error />
      </Field.Root>
      <Field.Root required>
        <Field.Label>Email</Field.Label>
        <Input name="email" type="email" />
        <Field.Error>Enter an email address like name@example.com</Field.Error>
      </Field.Root>
      <Button type="submit">Create account</Button>
    </Form>
  )
}

function Server() {
  const [taken, setTaken] = useState(false)
  return (
    <Form
      onSubmit={(e) => {
        e.preventDefault()
        setTaken(true)
      }}
    >
      <ErrorSummary />
      <Field.Root invalid={taken}>
        <Field.Label>Username</Field.Label>
        <Input defaultValue="ada" />
        <Field.Error>That username is taken</Field.Error>
      </Field.Root>
      <Button type="submit">Send</Button>
      <Button type="reset">Clear</Button>
    </Form>
  )
}

function Later({ pattern }: { pattern?: "disable" | "remount" | "fieldset" }) {
  const [taken, setTaken] = useState(false)
  const [pending, setPending] = useState(false)
  return (
    <Form
      onSubmit={(e) => {
        e.preventDefault()
        if (!taken) return setTaken(true)
        setPending(true)
        setTimeout(() => {
          setTaken(false)
          if (pattern !== "disable" && pattern !== "fieldset") setPending(false)
        }, 50)
      }}
    >
      <ErrorSummary />
      <Field.Root invalid={taken}>
        <Field.Label>Username</Field.Label>
        <Input defaultValue="ada" />
        <Field.Error>That username is taken</Field.Error>
      </Field.Root>
      <fieldset disabled={pattern === "fieldset" && pending}>
        <Button
          type="submit"
          key={pattern === "remount" && pending ? "busy" : "idle"}
          disabled={pattern === "disable" && pending}
        >
          Send
        </Button>
      </fieldset>
      {(pattern === "disable" || pattern === "fieldset") && <Button type="submit">Save draft</Button>}
    </Form>
  )
}

function Order({
  radio,
  checkbox,
  summaryMessages,
}: {
  radio?: Partial<RadioGroupRootProps>
  checkbox?: Partial<CheckboxGroupProps>
  summaryMessages?: FormProps["messages"]
}) {
  return (
    <Form onSubmit={(e) => e.preventDefault()}>
      <ErrorSummary messages={summaryMessages} />
      <RadioGroup.Root legend="Size" name="size" required {...radio}>
        <RadioGroup.Item value="s" label="Small" disabled />
        <RadioGroup.Item value="m" label="Medium" />
        <RadioGroup.Item value="l" label="Large" />
      </RadioGroup.Root>
      <CheckboxGroup legend="Toppings" name="toppings" required {...checkbox}>
        <Checkbox label="Cheese" value="cheese" />
        <Checkbox label="Ham" value="ham" />
      </CheckboxGroup>
      <Button type="submit">Order</Button>
    </Form>
  )
}

const name = () => screen.getByRole("textbox", { name: /^Name/ })
const email = () => screen.getByRole("textbox", { name: /^Email/ })
const submit = () => userEvent.click(screen.getByRole("button", { name: "Create account" }))
const summary = () => screen.queryByRole("alert")?.parentElement ?? null
const links = () => screen.queryAllByRole("link").map((l) => l.textContent)

describe("Form + ErrorSummary", () => {
  test("headingLevel sets the summary heading level", async () => {
    render(
      <Form>
        <ErrorSummary headingLevel={3} />
        <Field.Root required>
          <Field.Label>Name</Field.Label>
          <Input name="name" />
          <Field.Error />
        </Field.Root>
        <Button type="submit">Create account</Button>
      </Form>,
    )
    await submit()
    expect(screen.getByRole("heading", { level: 3, name: "There is a problem" })).toBeTruthy()
  })

  test("nothing shows before the first submit", () => {
    render(<Signup />)
    expect(summary()).toBeNull()
    expect(name().getAttribute("aria-invalid")).toBeNull()
    expect(screen.getByRole("button").closest("form")!.noValidate).toBe(true)
  })

  test("a failed submit: summary with a title and one link per error in DOM order, focused; onSubmit not called", async () => {
    const onSubmit = vi.fn()
    render(<Signup onSubmit={onSubmit} />)
    await submit()
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole("heading", { level: 2, name: "There is a problem" })).toBeTruthy()
    expect(links()).toEqual(["Name is required", "Enter an email address like name@example.com"])
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    expect(summary()!.tabIndex).toBe(-1)
  })

  test("errors show through Field: aria-invalid, Field.Error text, aria-describedby", async () => {
    render(<Signup />)
    await submit()
    expect(name().getAttribute("aria-invalid")).toBe("true")
    expect(name()).toHaveAccessibleDescription("Name is required")
    expect(email()).toHaveAccessibleDescription("Enter an email address like name@example.com")
  })

  test("keyboard: Tab to a summary link and Enter focuses its field; clicking does too", async () => {
    render(<Signup />)
    await submit()
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Name is required" }))
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("link", { name: /email address/ }))
    await userEvent.keyboard("{Enter}")
    expect(document.activeElement).toBe(email())
    await userEvent.click(screen.getByRole("link", { name: "Name is required" }))
    expect(document.activeElement).toBe(name())
    expect(location.hash).toBe("")
  })

  test("fixing a field removes its error and its link; a type error gets the invalid message", async () => {
    render(
      <Form>
        <ErrorSummary />
        <Field.Root required>
          <Field.Label>Email</Field.Label>
          <Input type="email" />
          <Field.Error />
        </Field.Root>
        <Field.Root required>
          <Field.Label>Name</Field.Label>
          <Input />
          <Field.Error />
        </Field.Root>
        <Button type="submit">Send</Button>
      </Form>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["Email is required", "Name is required"])
    await userEvent.type(email(), "nope")
    expect(links()).toEqual(["Email is not valid", "Name is required"])
    await userEvent.type(email(), "@example.com")
    expect(links()).toEqual(["Name is required"])
    expect(email().getAttribute("aria-invalid")).toBeNull()
    await userEvent.type(name(), "Ada")
    expect(summary()).toBeNull()
  })

  test("a valid submit calls onSubmit with the native event and shows no summary", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void; currentTarget: HTMLFormElement }) => {
      event.preventDefault()
      return Object.fromEntries(new FormData(event.currentTarget))
    })
    render(<Signup onSubmit={onSubmit} />)
    await userEvent.type(name(), "Ada")
    await userEvent.type(email(), "ada@example.com")
    await submit()
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit.mock.results[0]!.value).toEqual({ name: "Ada", email: "ada@example.com" })
    expect(summary()).toBeNull()
  })

  test("native hooks: invalid events fire, setCustomValidity text is used as is inline and after the label in the summary", async () => {
    const onInvalid = vi.fn()
    render(
      <Form>
        <ErrorSummary />
        <Field.Root>
          <Field.Label>Code</Field.Label>
          <Input
            onInvalid={onInvalid}
            onChange={(e) =>
              e.currentTarget.setCustomValidity(e.currentTarget.value === "x" ? "Code x is taken" : "")
            }
          />
          <Field.Error />
        </Field.Root>
        <Button type="submit">Send</Button>
      </Form>,
    )
    await userEvent.type(screen.getByRole("textbox"), "x")
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(onInvalid).toHaveBeenCalledOnce()
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Code x is taken")
    expect(links()).toEqual(["Code: Code x is taken"])
  })

  test("errors set by the app after submit (server errors) join the summary and move focus to it", async () => {
    render(<Server />)
    expect(summary()).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["That username is taken"])
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
  })

  test("a second failed submit focuses the summary again", async () => {
    render(<Signup />)
    await submit()
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await userEvent.click(screen.getByRole("link", { name: "Name is required" }))
    expect(document.activeElement).toBe(name())
    await submit()
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
  })

  test("a second submit with the same app errors focuses the summary again", async () => {
    render(<Server />)
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
  })

  test("a valid submit while an app error is shown, which the app then clears later: focus goes back to the submit button", async () => {
    render(<Later />)
    const send = screen.getByRole("button", { name: "Send" })
    await userEvent.click(send)
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await userEvent.click(send)
    await vi.waitFor(() => expect(summary()).toBeNull())
    expect(document.activeElement).toBe(send)
  })

  test("focus return: the submitter is used when the click did not focus it (Safari)", async () => {
    render(<Later />)
    const send = screen.getByRole("button", { name: "Send" })
    const form = send.closest("form")!
    form.requestSubmit(send)
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    ;(document.activeElement as HTMLElement).blur()
    expect(document.activeElement).toBe(document.body)
    form.requestSubmit(send)
    await vi.waitFor(() => expect(summary()).toBeNull())
    expect(document.activeElement).toBe(send)
  })

  test("focus return: a submitter disabled while pending falls back to the first enabled submit button", async () => {
    render(<Later pattern="disable" />)
    const send = screen.getByRole("button", { name: "Send" })
    await userEvent.click(send)
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await userEvent.click(send)
    await vi.waitFor(() => expect(summary()).toBeNull())
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Save draft" }))
  })

  test("focus return: a submitter in a fieldset disabled while pending falls back to an enabled submit button outside it", async () => {
    render(<Later pattern="fieldset" />)
    const send = screen.getByRole("button", { name: "Send" })
    await userEvent.click(send)
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await userEvent.click(send)
    await vi.waitFor(() => expect(summary()).toBeNull())
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Save draft" }))
  })

  test("focus return: the app unmounting a focused summary gives focus back to the submitter", async () => {
    function Removable() {
      const [show, setShow] = useState(true)
      return (
        <Form onSubmit={(e) => (e.preventDefault(), setTimeout(() => setShow(false), 50))}>
          {show && <ErrorSummary />}
          <Field.Root invalid>
            <Field.Label>Username</Field.Label>
            <Input defaultValue="ada" />
            <Field.Error>That username is taken</Field.Error>
          </Field.Root>
          <Button type="submit">Send</Button>
        </Form>
      )
    }
    render(<Removable />)
    const send = screen.getByRole("button", { name: "Send" })
    await userEvent.click(send)
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await vi.waitFor(() => expect(summary()).toBeNull())
    expect(document.activeElement).toBe(send)
  })

  test("focus return under StrictMode: a summary that mounts already visible still gives focus back", async () => {
    function Flash() {
      const [taken, setTaken] = useState(false)
      const [show, setShow] = useState(false)
      return (
        <Form
          onSubmit={(e) => {
            e.preventDefault()
            setTaken(true)
            setTimeout(() => setShow(true), 20)
            setTimeout(() => (setTaken(false), setShow(false)), 300)
          }}
        >
          {show && <ErrorSummary />}
          <Field.Root invalid={taken}>
            <Field.Label>Username</Field.Label>
            <Input defaultValue="ada" />
            <Field.Error>That username is taken</Field.Error>
          </Field.Root>
          <Button type="submit">Send</Button>
        </Form>
      )
    }
    render(
      <StrictMode>
        <Flash />
      </StrictMode>,
    )
    const send = screen.getByRole("button", { name: "Send" })
    await userEvent.click(send)
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await vi.waitFor(() => expect(summary()).toBeNull())
    expect(document.activeElement).toBe(send)
  })

  test("focus return: a submitter remounted while pending falls back to the new submit button", async () => {
    render(<Later pattern="remount" />)
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    await vi.waitFor(() => expect(summary()).toBeNull())
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Send" }))
  })

  test("focus return: the target is cleared, so a later valid submit with focus on body moves nothing", async () => {
    render(<Signup onSubmit={(e) => e.preventDefault()} />)
    await submit()
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await userEvent.type(name(), "Ada")
    await userEvent.type(email(), "ada@example.com")
    await vi.waitFor(() => expect(summary()).toBeNull())
    ;(document.activeElement as HTMLElement).blur()
    name().closest("form")!.requestSubmit()
    await new Promise((r) => setTimeout(r, 50))
    expect(document.activeElement).toBe(document.body)
  })

  test("a control with no Field.Error is listed with its validation message, links to it and gets the summary focus", async () => {
    const onSubmit = vi.fn()
    render(
      <Form onSubmit={onSubmit}>
        <ErrorSummary />
        <Field.Root required>
          <Field.Label>Name</Field.Label>
          <Input defaultValue="Ada" />
          <Field.Error />
        </Field.Root>
        <Checkbox label="I accept the terms" required />
        <Button type="submit">Send</Button>
      </Form>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(links()).toEqual(["I accept the terms is required"])
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await userEvent.click(screen.getByRole("link"))
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "I accept the terms" }))
  })

  test("custom validity messages are named by their control's label in the summary, not inline", async () => {
    render(
      <Form>
        <ErrorSummary />
        <Field.Root required>
          <Field.Label>Language</Field.Label>
          <Combobox.Root items={[{ value: "en", label: "English" }]}>
            <Combobox.Input />
          </Combobox.Root>
        </Field.Root>
        <Field.Root>
          <Field.Label>Count</Field.Label>
          <NumberField defaultValue={9} max={5} />
          <Field.Error />
        </Field.Root>
        <Button type="submit">Send</Button>
      </Form>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["Language: Choose an option from the list", "Count: Enter 5 or less"])
    expect(screen.getByRole("spinbutton", { name: "Count" })).toHaveAccessibleDescription("Enter 5 or less")
  })

  test("messages.custom: ErrorSummary's prop wins over Form's, which wins over the provider", async () => {
    const Promo = (props: { form?: FormProps["messages"]; summary?: FormProps["messages"] }) => (
      <Form messages={props.form}>
        <ErrorSummary messages={props.summary} />
        <input id="promo" aria-label="Promo code" ref={(el) => el?.setCustomValidity("Taken")} />
        <Button type="submit">Send</Button>
      </Form>
    )
    const { unmount } = render(
      <ParleyProvider messages={{ formValidation: { custom: (l, msg) => `${l} (provider): ${msg}` } }}>
        <Promo />
      </ParleyProvider>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["Promo code (provider): Taken"])
    unmount()
    const again = render(<Promo form={{ custom: (l, msg) => `${l} (form): ${msg}` }} />)
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["Promo code (form): Taken"])
    again.unmount()
    render(
      <Promo
        form={{ custom: (l, msg) => `${l} (form): ${msg}` }}
        summary={{ custom: (l, msg) => `${msg} — ${l}` }}
      />,
    )
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["Taken — Promo code"])
  })

  test("an undefined key in ErrorSummary's messages falls back to Form's", async () => {
    render(
      <Form messages={{ custom: (l, msg) => `${l} (form): ${msg}` }}>
        <ErrorSummary messages={{ custom: undefined } as unknown as FormProps["messages"]} />
        <input id="promo" aria-label="Promo code" ref={(el) => el?.setCustomValidity("Taken")} />
        <Button type="submit">Send</Button>
      </Form>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["Promo code (form): Taken"])
  })

  test("messages.valueMissing and messages.invalid: ErrorSummary's prop wins over Form's, which wins over the provider; inline text stays Form's", async () => {
    const Two = (props: { form?: FormProps["messages"]; summary?: FormProps["messages"] }) => (
      <Form messages={props.form}>
        <ErrorSummary messages={props.summary} />
        <Field.Root required>
          <Field.Label>Name</Field.Label>
          <Input />
          <Field.Error />
        </Field.Root>
        <input id="mail" type="email" aria-label="Email" defaultValue="x" />
        <Button type="submit">Send</Button>
      </Form>
    )
    const tagged = (who: string): NonNullable<FormProps["messages"]> => ({
      valueMissing: (l) => `${l} missing (${who})`,
      invalid: (l) => `${l} wrong (${who})`,
    })
    const { unmount } = render(
      <ParleyProvider messages={{ formValidation: tagged("provider") }}>
        <Two />
      </ParleyProvider>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["Name missing (provider)", "Email wrong (provider)"])
    unmount()
    const again = render(<Two form={tagged("form")} />)
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["Name missing (form)", "Email wrong (form)"])
    again.unmount()
    render(<Two form={tagged("form")} summary={tagged("summary")} />)
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["Name missing (summary)", "Email wrong (summary)"])
    expect(name()).toHaveAccessibleDescription("Name missing (form)")
  })

  test("the summary names a control by aria-labelledby, then aria-label, then its label, then its name", async () => {
    render(
      <Form>
        <ErrorSummary />
        <span id="hint">Voucher</span>
        <input id="a" aria-labelledby="hint" name="voucher" />
        <input id="b" aria-label="Promo code" name="promo" />
        <label htmlFor="c">Coupon</label>
        <input id="c" name="coupon" />
        <input id="d" name="gift" />
        <Button type="submit">Send</Button>
      </Form>,
    )
    for (const id of ["a", "b", "c", "d"])
      (document.getElementById(id) as HTMLInputElement).setCustomValidity("Taken")
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["Voucher: Taken", "Promo code: Taken", "Coupon: Taken", "gift: Taken"])
  })

  test("a failed submit the summary cannot list (control without an id) focuses the control", async () => {
    render(
      <Form>
        <ErrorSummary />
        <input aria-label="Code" required />
        <Button type="submit">Send</Button>
      </Form>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(summary()).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Code" }))
  })

  test("without an ErrorSummary, a failed submit focuses the first invalid control", async () => {
    render(<Signup summary={false} />)
    await submit()
    expect(document.activeElement).toBe(name())
    expect(name().getAttribute("aria-invalid")).toBe("true")
  })

  test("reset clears the errors and the summary", async () => {
    render(
      <Form>
        <ErrorSummary />
        <Field.Root required>
          <Field.Label>Name</Field.Label>
          <Input />
          <Field.Error />
        </Field.Root>
        <Button type="submit">Send</Button>
        <Button type="reset">Clear</Button>
      </Form>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(summary()).not.toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Clear" }))
    expect(summary()).toBeNull()
    expect(name().getAttribute("aria-invalid")).toBeNull()
  })

  test("reset hides a summary of app errors", async () => {
    render(<Server />)
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["That username is taken"])
    await userEvent.click(screen.getByRole("button", { name: "Clear" }))
    expect(summary()).toBeNull()
  })

  test("messages: from the prop and from the provider", async () => {
    const { unmount } = render(<Signup messages={{ valueMissing: (l) => `Fill in ${l}` }} />)
    await submit()
    expect(links()[0]).toBe("Fill in Name")
    unmount()
    render(
      <ParleyProvider messages={{ formValidation: { summaryTitle: "Opravte chyby" } }}>
        <Signup />
      </ParleyProvider>,
    )
    await submit()
    expect(screen.getByRole("heading", { name: "Opravte chyby" })).toBeTruthy()
    expect(links()[0]).toBe("Name is required")
  })

  test("pass-through: className, rest props and ref on Form and ErrorSummary", async () => {
    const formRef = createRef<HTMLFormElement>()
    const summaryRef = createRef<HTMLDivElement>()
    render(
      <Form ref={formRef} className="f" data-testid="form">
        <ErrorSummary ref={summaryRef} className="s" data-testid="summary" />
        <Field.Root required>
          <Field.Label>Name</Field.Label>
          <Input />
          <Field.Error />
        </Field.Root>
        <Button type="submit">Send</Button>
      </Form>,
    )
    expect(formRef.current).toBe(screen.getByTestId("form"))
    expect(formRef.current?.className).toBe("parley-form f")
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(summaryRef.current).toBe(screen.getByTestId("summary"))
    expect(summaryRef.current?.className).toBe("parley-error-summary s")
  })

  test("groups: a required RadioGroup and CheckboxGroup submitted empty show the error on the group, invalid, listed in the summary", async () => {
    const onSubmit = vi.fn()
    render(
      <Form onSubmit={onSubmit}>
        <ErrorSummary />
        <RadioGroup.Root legend="Size" name="size" required>
          <RadioGroup.Item value="m" label="Medium" />
        </RadioGroup.Root>
        <Button type="submit">Order</Button>
      </Form>,
    )
    const size = screen.getByRole("radiogroup", { name: "Size" })
    expect(size.hasAttribute("aria-invalid")).toBe(false)
    await userEvent.click(screen.getByRole("button", { name: "Order" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(size.getAttribute("aria-invalid")).toBe("true")
    expect(size).toHaveAccessibleDescription("Size is required")
    expect(links()).toEqual(["Size is required"])
  })

  test("groups: summary links go to each group's first enabled control; inline errors on the group and on every checkbox", async () => {
    render(<Order />)
    await userEvent.click(screen.getByRole("button", { name: "Order" }))
    expect(links()).toEqual(["Size is required", "Toppings is required"])
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    const toppings = screen.getByRole("group", { name: "Toppings" })
    expect(toppings).toHaveAccessibleDescription("Toppings is required")
    for (const box of screen.getAllByRole("checkbox")) {
      expect(box.getAttribute("aria-invalid")).toBe("true")
      expect(box).toHaveAccessibleDescription("Toppings is required")
    }
    await userEvent.click(screen.getByRole("link", { name: "Size is required" }))
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Medium" }))
    await userEvent.click(screen.getByRole("link", { name: "Toppings is required" }))
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Cheese" }))
  })

  test("groups: without a summary the first enabled control of the first invalid group gets focus", async () => {
    render(
      <Form>
        <RadioGroup.Root legend="Size" name="size" required>
          <RadioGroup.Item value="m" label="Medium" />
          <RadioGroup.Item value="l" label="Large" />
        </RadioGroup.Root>
        <Button type="submit">Order</Button>
      </Form>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Order" }))
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Medium" }))
  })

  test("groups: fixing a group removes its error and its link; reset clears the rest", async () => {
    render(<Order />)
    await userEvent.click(screen.getByRole("button", { name: "Order" }))
    await userEvent.click(screen.getByRole("radio", { name: "Large" }))
    expect(links()).toEqual(["Toppings is required"])
    expect(screen.getByRole("radiogroup", { name: "Size" }).hasAttribute("aria-invalid")).toBe(false)
    await userEvent.click(screen.getByRole("checkbox", { name: "Ham" }))
    expect(summary()).toBeNull()
    expect(screen.getByRole("checkbox", { name: "Cheese" }).hasAttribute("aria-invalid")).toBe(false)
    await userEvent.click(screen.getByRole("checkbox", { name: "Ham" }))
    await userEvent.click(screen.getByRole("button", { name: "Order" }))
    expect(links()).toEqual(["Toppings is required"])
    screen.getByRole("button", { name: "Order" }).closest("form")!.reset()
    await vi.waitFor(() => expect(summary()).toBeNull())
    expect(screen.queryByText("Toppings is required")).toBeNull()
  })

  test("groups: the app's error prop wins over the validation message; invalid={false} suppresses it; summary messages name the group by its legend", async () => {
    const { unmount } = render(
      <Order radio={{ error: "Pick a size for your pizza" }} checkbox={{ invalid: false }} />,
    )
    await userEvent.click(screen.getByRole("button", { name: "Order" }))
    expect(links()).toEqual(["Pick a size for your pizza"])
    expect(screen.getByRole("radiogroup", { name: "Size" })).toHaveAccessibleDescription(
      "Pick a size for your pizza",
    )
    expect(screen.getByRole("group", { name: "Toppings" }).hasAttribute("data-invalid")).toBe(false)
    unmount()
    render(<Order summaryMessages={{ valueMissing: (l) => `${l} missing` }} />)
    await userEvent.click(screen.getByRole("button", { name: "Order" }))
    expect(links()).toEqual(["Size missing", "Toppings missing"])
    expect(screen.getByRole("radiogroup", { name: "Size" })).toHaveAccessibleDescription("Size is required")
  })

  test("groups: select all fixes a required CheckboxGroup; its summary link skips select all for the first item", async () => {
    render(<Order checkbox={{ selectAll: "All" }} radio={{ required: false }} />)
    await userEvent.click(screen.getByRole("button", { name: "Order" }))
    expect(links()).toEqual(["Toppings is required"])
    await userEvent.click(screen.getByRole("link", { name: "Toppings is required" }))
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Cheese" }))
    await userEvent.click(screen.getByRole("checkbox", { name: "All" }))
    expect(summary()).toBeNull()
    expect(screen.getByRole("group", { name: "Toppings" }).hasAttribute("data-invalid")).toBe(false)
    expect(screen.queryByText("Toppings is required")).toBeNull()
  })

  test("groups: a group that unmounts drops its error, so it comes back clean", async () => {
    function Toggled() {
      const [shown, setShown] = useState(true)
      return (
        <Form>
          <ErrorSummary />
          {shown && (
            <RadioGroup.Root legend="R" name="r" required>
              <RadioGroup.Item value="a" label="A" />
            </RadioGroup.Root>
          )}
          <Button type="button" onClick={() => setShown((s) => !s)}>
            Toggle
          </Button>
          <Button type="submit">Send</Button>
        </Form>
      )
    }
    render(<Toggled />)
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(links()).toEqual(["R is required"])
    await userEvent.click(screen.getByRole("button", { name: "Toggle" }))
    await userEvent.click(screen.getByRole("button", { name: "Toggle" }))
    expect(screen.queryByText("R is required")).toBeNull()
    expect(summary()).toBeNull()
    expect(screen.getByRole("radiogroup", { name: "R" }).hasAttribute("aria-invalid")).toBe(false)
  })

  test("groups: axe with group errors shown", async () => {
    render(<Order />)
    await userEvent.click(screen.getByRole("button", { name: "Order" }))
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await expectNoAxeViolations()
  })

  test("ErrorSummary outside Form throws", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<ErrorSummary />)).toThrow("ErrorSummary must be used inside Form")
    error.mockRestore()
  })

  test("axe: before submit, with the summary shown, after following a link", async () => {
    render(<Signup />)
    await expectNoAxeViolations()
    await submit()
    await vi.waitFor(() => expect(document.activeElement).toBe(summary()))
    await expectNoAxeViolations()
    await userEvent.click(screen.getByRole("link", { name: "Name is required" }))
    await expectNoAxeViolations()
  })
})
