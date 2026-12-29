import { createElement as h } from "react"
import { hydrateRoot } from "react-dom/client"
import { App } from "./app.js"

const nonce = document.querySelector("style[data-precedence]")?.nonce || undefined
hydrateRoot(document, h(App, { nonce }), {
  onRecoverableError: (error) => console.error("recoverable", error),
})
