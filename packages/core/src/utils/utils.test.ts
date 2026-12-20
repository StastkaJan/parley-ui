import { describe, expect, test, vi } from "vitest"
import { composeRefs, cx, safeUrl } from "."

describe("cx", () => {
  test("joins truthy classes, undefined when empty", () => {
    expect(cx("a", false, null, undefined, "b")).toBe("a b")
    expect(cx(false, undefined)).toBeUndefined()
  })
})

describe("safeUrl", () => {
  test.each([
    "https://x.cz",
    "http://x.cz/a?b",
    "mailto:a@b.cz",
    "tel:+420123456789",
    "/path",
    "#hash",
    "?q=1",
    "relative/page",
  ])("allows %s", (url) => expect(safeUrl(url)).toBe(url))
  test.each([
    "javascript:alert(1)",
    " javascript:alert(1)",
    "JAVASCRIPT:alert(1)",
    "java\tscript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:x",
    "file:///etc/passwd",
    "",
  ])("blocks %j", (url) => expect(safeUrl(url)).toBeUndefined())
  test("null and undefined", () => {
    expect(safeUrl(null)).toBeUndefined()
    expect(safeUrl(undefined)).toBeUndefined()
  })
})

describe("composeRefs", () => {
  test("sets object and callback refs, then clears them", () => {
    const obj = { current: null as string | null }
    const fn = vi.fn()
    const cleanup = composeRefs<string>(obj, fn, null)("node")
    expect(obj.current).toBe("node")
    expect(fn).toHaveBeenCalledWith("node")
    cleanup()
    expect(obj.current).toBeNull()
    expect(fn).toHaveBeenLastCalledWith(null)
  })

  test("uses a callback ref's own cleanup when it returns one", () => {
    const inner = vi.fn()
    const fn = vi.fn(() => inner)
    composeRefs<string>(fn)("node")()
    expect(inner).toHaveBeenCalledOnce()
    expect(fn).toHaveBeenCalledTimes(1)
  })
})
