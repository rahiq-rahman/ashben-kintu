import { createReadStream, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const publicDir = fileURLToPath(new URL("./public", import.meta.url));

// In dev, Vite would answer /templates/<id>/ with the homepage (its app fallback) and inject
// its client script into the pages. The demos are plain pages in public/, so serve them as they are.
function servePublicPages(): Plugin {
  return {
    name: "serve-public-pages",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [url, query] = (req.url ?? "").split("?");
        // "/admin" or "/templates/gulnar" without the slash: send the browser to the folder, as Netlify does,
        // instead of letting Vite answer with the homepage.
        if (/^\/(templates|admin|replies)(\/[^/.]+)*$/.test(url)) {
          const index = fileURLToPath(new URL(`.${url}/index.html`, `file://${publicDir}/`));
          if (index.startsWith(publicDir) && existsSync(index)) {
            res.statusCode = 301;
            res.setHeader("Location", `${url}/${query ? `?${query}` : ""}`);
            return res.end();
          }
        }
        if (!/^\/(templates|admin|replies)\//.test(url) && url !== "/404.html") return next();
        const file = fileURLToPath(new URL(`.${url.endsWith("/") ? `${url}index.html` : url}`, `file://${publicDir}/`));
        if (!file.startsWith(publicDir) || !file.endsWith(".html") || !existsSync(file)) return next();
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        createReadStream(file).pipe(res);
      });
    },
  };
}

// The homepage is a React app in web/. Everything in public/ (templates, admin, replies, music,
// thumbs, site.config.js, site.css) is copied into dist/ unchanged.
export default defineConfig({
  root: "web",
  publicDir: "../public",
  plugins: [react(), servePublicPages()],
  build: { outDir: "../dist", emptyOutDir: true },
  server: { port: 5173, strictPort: true },
});
