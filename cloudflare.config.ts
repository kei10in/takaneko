import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "takaneko",
    entrypoint: "./workers/app.ts",
    compatibilityDate: "2025-04-04",
    compatibilityFlags: ["nodejs_compat_v2"],
    observability: { enabled: true },
    assets: { notFoundHandling: "404-page" },
    env: { ASSETS: bindings.assets() },
  },
});
