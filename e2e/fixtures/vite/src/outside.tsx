import "./tailwind.css"
import { Badge, Button, ParleyProvider } from "parley-ui"
import { createRoot } from "react-dom/client"

createRoot(document.getElementById("root")!).render(
  <>
    <Badge>New</Badge>
    <ParleyProvider layerOrder="theme, base, parley, components, utilities">
      <Button>Save</Button>
    </ParleyProvider>
  </>,
)
