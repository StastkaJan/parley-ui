import { Button, Kbd, ParleyProvider } from "parley-ui"
import { createElement as h, useEffect, useState } from "react"

function Later() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? h(Kbd, null, "K") : null
}

export function App({ nonce }) {
  return h(
    "html",
    { lang: "en" },
    h("head", null, h("meta", { charSet: "utf-8" }), h("title", null, "SSR")),
    h("body", null, h(ParleyProvider, { nonce }, h(Button, null, "Save"), h(Later))),
  )
}
