// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { Connect, ViteDevServer } from "vite";
import { loadEnv, type Plugin } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

function loadServerAdminEnv(mode: string) {
  const env = loadEnv(mode, process.cwd(), "ADMIN_");
  for (const [key, value] of Object.entries(env)) {
    if (value && !process.env[key]) {
      process.env[key] = value;
    }
  }
}

const LEGACY_PNG_ROUTE_RE = /^\/images\/([a-z0-9_-]+)\.png(\?.*)?$/i;
const DEV_NON_HTML_PREFIXES = [
  "/@vite/",
  "/@fs/",
  "/@id/",
  "/@react-refresh",
  "/api/",
  "/assets/",
  "/images/",
  "/src/",
  "/_",
  "/favicon",
];

function createLegacyImageRewriteMiddleware(): Connect.NextHandleFunction {
  return (req, _res, next) => {
    const method = req.method ?? "GET";
    if (method !== "GET" && method !== "HEAD") return next();
    const url = req.url ?? "";
    const match = LEGACY_PNG_ROUTE_RE.exec(url);
    if (!match) return next();

    const baseName = match[1];
    const query = match[2] ?? "";
    const publicDir = resolve(process.cwd(), "public", "images");
    const pngPath = resolve(publicDir, `${baseName}.png`);
    const jpgPath = resolve(publicDir, `${baseName}.jpg`);

    if (!existsSync(pngPath) && existsSync(jpgPath)) {
      req.url = `/images/${baseName}.jpg${query}`;
    }
    return next();
  };
}

function createDevNoStoreHtmlMiddleware(): Connect.NextHandleFunction {
  return (req, res, next) => {
    const method = req.method ?? "GET";
    const url = req.url ?? "";
    const accept = req.headers.accept ?? "";
    const isHtmlDoc =
      (method === "GET" || method === "HEAD") &&
      accept.includes("text/html") &&
      !DEV_NON_HTML_PREFIXES.some((prefix) => url.startsWith(prefix));

    if (isHtmlDoc) {
      res.setHeader("Cache-Control", "no-store");
    }
    return next();
  };
}

function registerDevServerMiddlewares(server: ViteDevServer) {
  server.middlewares.use(createLegacyImageRewriteMiddleware());
  server.middlewares.use(createDevNoStoreHtmlMiddleware());
}

function serverAdminEnvPlugin(): Plugin {
  return {
    name: "admin:server-env",
    configResolved(config) {
      loadServerAdminEnv(config.mode);
    },
    configureServer(server) {
      loadServerAdminEnv("development");
      registerDevServerMiddlewares(server);
    },
    configurePreviewServer(server) {
      loadServerAdminEnv("production");
      server.middlewares.use(createLegacyImageRewriteMiddleware());
    },
  };
}

export default defineConfig({
  plugins: [serverAdminEnvPlugin()],
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
