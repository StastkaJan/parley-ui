import "./globals.css"
import { ParleyProvider } from "parley-ui"

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <ParleyProvider layerOrder="theme, base, parley, components, utilities">{children}</ParleyProvider>
      </body>
    </html>
  )
}
