import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: [
        "plain.html",
        "tailwind.html",
        "tailwind-no-order.html",
        "off.html",
        "outside.html",
        "src/hydrate.js",
      ],
      output: { entryFileNames: "assets/[name].js" },
    },
  },
})
