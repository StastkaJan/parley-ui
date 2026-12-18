import { describe, expect, test } from "vitest"
import { cs, en, mergeMessages, resolveMessages } from "."

function shape(value: unknown): unknown {
  if (typeof value === "function") return `fn/${value.length}`
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, shape(v)]),
    )
  }
  return typeof value
}

describe("messages", () => {
  test("cs has every key en has, with the same kind of value", () => {
    expect(shape(cs)).toEqual(shape(en))
  })

  test("resolve: later overrides win, missing keys fall back to en", () => {
    expect(resolveMessages("toast", { close: "Provider" }, { close: "Prop" })).toEqual({
      ...en.toast,
      close: "Prop",
    })
    expect(resolveMessages("toast", undefined)).toEqual(en.toast)
  })

  test("merge: nested layers merge per slice", () => {
    const merged = mergeMessages({ toast: { close: "A" } }, { toast: { region: "B" } })
    expect(merged.toast).toEqual({ close: "A", region: "B" })
  })
})
