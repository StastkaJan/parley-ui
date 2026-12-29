import { composeRefs, cx } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import { useEffect, useId, useRef, type ComponentProps, type MouseEvent } from "react"
import { useField } from "../field"
import { useMessages, Styles } from "../provider"
import { useControllableState } from "../utils"
import passwordInputCss from "../styles/generated/password-input"

export interface PasswordInputProps extends Omit<ComponentProps<"input">, "type" | "size"> {
  /** Control height. */
  size?: "sm" | "md" | "lg" | undefined
  /** Whether the password is shown as plain text (controlled). */
  visible?: boolean | undefined
  /** Whether the password starts shown (uncontrolled). */
  defaultVisible?: boolean | undefined
  /** Called when the toggle shows or hides the password. */
  onVisibleChange?: ((visible: boolean) => void) | undefined
  /** Overrides the `passwordInput` messages. */
  messages?: MessageOverrides<"passwordInput"> | undefined
}

/** A password input with a show/hide toggle. `className` and `style` go on the wrapper; rest props and `ref` go to the `<input>`. Joins `Field` like `Input`. */
export function PasswordInput({
  size = "md",
  visible,
  defaultVisible = false,
  onVisibleChange,
  messages,
  className,
  style,
  id,
  "aria-describedby": describedBy,
  ref,
  ...rest
}: PasswordInputProps) {
  const field = useField({ id, "aria-describedby": describedBy, "aria-label": rest["aria-label"] })
  const fallbackId = useId()
  const inputId = field.id ?? fallbackId
  const disabled = rest.disabled ?? field.disabled
  const m = useMessages("passwordInput", messages)
  const [shown, setShown] = useControllableState({
    value: visible,
    defaultValue: defaultVisible,
    onChange: onVisibleChange,
  })
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const form = input.current?.form
    if (!form) return
    const hide = () => setShown(false)
    form.addEventListener("submit", hide)
    return () => form.removeEventListener("submit", hide)
  }, [setShown])
  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    // Safari does not focus a clicked button; keep focus on the toggle in every browser.
    event.currentTarget.focus()
    setShown(!shown)
  }
  return (
    <>
      <Styles name="password-input" css={passwordInputCss} />
      <span
        data-scope="password-input"
        data-part="root"
        data-size={size}
        data-state={shown ? "visible" : "hidden"}
        data-disabled={disabled || undefined}
        className={cx("parley-password-input", className)}
        style={style}
      >
        <input
          data-scope="password-input"
          data-part="input"
          type={shown ? "text" : "password"}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          {...field}
          {...rest}
          ref={composeRefs(ref, input)}
          id={inputId}
        />
        <button
          data-scope="password-input"
          data-part="toggle"
          type="button"
          aria-label={m.show}
          aria-pressed={shown}
          aria-controls={inputId}
          disabled={disabled}
          onClick={toggle}
        >
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            focusable="false"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5Z" />
            <circle cx="8" cy="8" r="2" />
            {shown && <path d="M2 2l12 12" />}
          </svg>
        </button>
      </span>
    </>
  )
}
