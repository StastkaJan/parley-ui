import { readFile } from "node:fs/promises"
import { createServer } from "node:http"
import { extname, join } from "node:path"
import { createElement as h } from "react"
import { renderToPipeableStream, renderToString } from "react-dom/server"
import { App } from "./src/app.js"

const dist = new URL("./dist/", import.meta.url).pathname
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" }
const port = Number(process.argv[2] ?? 6008)

function stream(res, nonce) {
  const headers = { "content-type": "text/html" }
  if (nonce) headers["content-security-policy"] = `style-src 'nonce-${nonce}'; style-src-attr 'unsafe-inline'`
  const { pipe } = renderToPipeableStream(h(App, { nonce }), {
    bootstrapModules: ["/assets/hydrate.js"],
    ...(nonce && { nonce: { style: nonce } }),
    onShellReady() {
      res.writeHead(200, headers)
      pipe(res)
    },
  })
}

createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname
  if (path === "/ssr") return stream(res)
  if (path === "/csp") return stream(res, "x")
  if (path === "/string") {
    res.writeHead(200, { "content-type": "text/plain" })
    return res.end(renderToString(h(App)))
  }
  try {
    const file = path === "/" ? "plain.html" : path.slice(1)
    const body = await readFile(join(dist, file))
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" })
    res.end(body)
  } catch {
    res.writeHead(404).end()
  }
}).listen(port)
