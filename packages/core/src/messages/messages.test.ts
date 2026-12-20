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
    expect(resolveMessages("common", { close: "Provider" }, { close: "Prop" })).toEqual({
      ...en.common,
      close: "Prop",
    })
    expect(resolveMessages("common", undefined)).toEqual(en.common)
  })

  test("interpolation: a message can be a typed function; an override replaces it", () => {
    expect(resolveMessages("pagination").page(3)).toBe("Page 3")
    expect(cs.pagination.page(3)).toBe("Stránka 3")
    expect(resolveMessages("pagination", { page: (n) => `Strana ${n}` }).page(3)).toBe("Strana 3")
    // @ts-expect-error a page label takes a number
    expect(resolveMessages("pagination").page("x")).toBe("Page x")
  })

  test("merge: nested layers merge per slice", () => {
    const merged = mergeMessages({ common: { close: "A" } }, { common: { loading: "B" } })
    expect(merged.common).toEqual({ close: "A", loading: "B" })
  })
})
