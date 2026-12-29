import "parley-ui/styles.css"
import { Button, ParleyProvider } from "parley-ui"
import { createRoot } from "react-dom/client"

createRoot(document.getElementById("root")!).render(
  <ParleyProvider injectStyles={false}>
    <Button>Save</Button>
  </ParleyProvider>,
)
