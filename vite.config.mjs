import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  // Pages serves a prebuilt index. Vite must start from the React source, even
  // on a fresh checkout, instead of bundling the previous release again.
  plugins: [{
    name: "blix-source-entry",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        if (!html.includes('data-blix-release') && !html.includes('globalThis.blixFiles=')) return html;
        return html.split('<style>')[0] + '</head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>';
      }
    }
  }, react()],
});
