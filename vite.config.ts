import path from "node:path";
import type { Connect, Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Vite's SPA fallback answers `/studio` (no trailing slash) with the student
// app's index.html, so send it to the studio entry instead. Static hosts
// usually add the slash themselves for a directory with an index.html.
const redirectToStudio: Connect.NextHandleFunction = (req, res, next) => {
  const [pathname, query] = (req.url ?? "").split("?");

  if (pathname !== "/studio") return next();

  res.statusCode = 302;
  res.setHeader("Location", query ? `/studio/?${query}` : "/studio/");
  res.end();
};

function studioRedirect(): Plugin {
  return {
    name: "studio-redirect",
    // Middlewares added here run before Vite's own, including the fallback.
    configureServer: (server) => void server.middlewares.use(redirectToStudio),
    configurePreviewServer: (server) =>
      void server.middlewares.use(redirectToStudio),
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), studioRedirect()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    rolldownOptions: {
      // Two pages: the student app and the authoring studio. The student
      // entry never imports studio code (enforced in eslint.config.js).
      input: {
        main: path.resolve(import.meta.dirname, "index.html"),
        studio: path.resolve(import.meta.dirname, "studio/index.html"),
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: false,
  },
});
