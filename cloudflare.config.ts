import { defineConfig } from "cf/config"

export default defineConfig({
  worker: {
    name: "recipes",
    entrypoint: "@tanstack/react-start/server-entry",
    compatibilityDate: "2026-12-24",
    compatibilityFlags: ["nodejs_compat"],
    domains: ["recipes.zapmaster14.com"],
    workersDev: false,
    previewUrls: false,
    observability: {
      enabled: true,
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
  },
})
