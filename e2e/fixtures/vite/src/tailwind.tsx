import "./tailwind.css"
import { Button, ParleyProvider } from "parley-ui"
import { createRoot } from "react-dom/client"

createRoot(document.getElementById("root")!).render(
  <ParleyProvider layerOrder="theme, base, parley, components, utilities">
    <Button>Save</Button>
    <Button className="rounded-none">Utility</Button>
  </ParleyProvider>,
)
