import { render, screen } from "@testing-library/react"
import { createRef } from "react"
import { describe, expect, test, vi } from "vitest"
import { expectNoAxeViolations } from "../test/axe"
import { Avatar } from "."

const ok =
  "data:image/svg+xml;utf8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"/>')
const other =
  "data:image/svg+xml;utf8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="8"/>')
const broken = "/does-not-exist.png"

describe("Avatar", () => {
  test("shows the fallback while loading, then the image with its alt", async () => {
    const onStatusChange = vi.fn()
    render(
      <Avatar.Root onStatusChange={onStatusChange}>
        <Avatar.Image src={ok} alt="Jana Nováková" />
        <Avatar.Fallback>JN</Avatar.Fallback>
      </Avatar.Root>,
    )
    await vi.waitFor(() => expect(screen.getByRole("img", { name: "Jana Nováková" })).toBeVisible())
    expect(screen.getByText("JN")).not.toBeVisible()
    expect(onStatusChange).toHaveBeenLastCalledWith("loaded")
  })

  test("keeps the fallback when the image fails", async () => {
    const onStatusChange = vi.fn()
    render(
      <Avatar.Root onStatusChange={onStatusChange}>
        <Avatar.Image src={broken} alt="Jana" />
        <Avatar.Fallback>JN</Avatar.Fallback>
      </Avatar.Root>,
    )
    await vi.waitFor(() => expect(onStatusChange).toHaveBeenLastCalledWith("error"))
    expect(screen.getByText("JN")).toBeVisible()
    expect(screen.queryByRole("img", { name: "Jana" })).toBeNull()
  })

  test("consumer ids on root and image: removing the image still shows the fallback", async () => {
    function Photo({ image }: { image: boolean }) {
      return (
        <Avatar.Root id="jana">
          {image && <Avatar.Image id="jana-photo" src={ok} alt="Jana" />}
          <Avatar.Fallback>JN</Avatar.Fallback>
        </Avatar.Root>
      )
    }
    const { rerender } = render(<Photo image />)
    await vi.waitFor(() => expect(screen.getByRole("img", { name: "Jana" })).toBeVisible())
    expect(screen.getByRole("img").id).toBe("jana-photo")
    expect(screen.getByText("JN")).not.toBeVisible()
    rerender(<Photo image={false} />)
    await vi.waitFor(() => expect(screen.getByText("JN")).toBeVisible())
  })

  test("a consumer id on the image: a src change is still tracked and reported", async () => {
    const onStatusChange = vi.fn()
    const photo = (src: string) => (
      <Avatar.Root onStatusChange={onStatusChange}>
        <Avatar.Image id="jana-photo" src={src} alt="Jana" />
        <Avatar.Fallback>JN</Avatar.Fallback>
      </Avatar.Root>
    )
    const { rerender } = render(photo(ok))
    await vi.waitFor(() => expect(onStatusChange).toHaveBeenCalledWith("loaded"))
    rerender(photo(other))
    await vi.waitFor(() => expect(onStatusChange.mock.calls).toEqual([["loaded"], ["loaded"]]))
  })

  test("anatomy and pass-through", () => {
    const ref = createRef<HTMLSpanElement>()
    render(
      <Avatar.Root ref={ref} className="mine" size="lg" shape="square" data-testid="root">
        <Avatar.Fallback className="fb">AB</Avatar.Fallback>
      </Avatar.Root>,
    )
    const root = screen.getByTestId("root")
    expect(ref.current).toBe(root)
    expect(root.className).toBe("parley-avatar mine")
    expect(root.dataset.scope).toBe("avatar")
    expect(root.dataset.part).toBe("root")
    expect(root.dataset.size).toBe("lg")
    expect(root.dataset.shape).toBe("square")
    expect(screen.getByText("AB").className).toBe("fb")
  })

  test("parts outside Avatar.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Avatar.Fallback>x</Avatar.Fallback>)).toThrow(
      "Avatar.Fallback must be used inside Avatar.Root",
    )
    error.mockRestore()
  })

  test("axe: loading, loaded, error", async () => {
    render(
      <div>
        <Avatar.Root>
          <Avatar.Image src={ok} alt="Loaded" />
          <Avatar.Fallback>LO</Avatar.Fallback>
        </Avatar.Root>
        <Avatar.Root>
          <Avatar.Image src={broken} alt="Failed" />
          <Avatar.Fallback>FA</Avatar.Fallback>
        </Avatar.Root>
      </div>,
    )
    await expectNoAxeViolations()
    await vi.waitFor(() => expect(screen.getByRole("img", { name: "Loaded" })).toBeVisible())
    await expectNoAxeViolations()
  })
})
