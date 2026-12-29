import "./tailwind.css"
import { Button, ParleyProvider } from "parley-ui"
import { createRoot } from "react-dom/client"

createRoot(document.getElementById("root")!).render(
  <ParleyProvider>
    <Button>Save</Button>
  </ParleyProvider>,
)
