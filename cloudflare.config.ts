import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "tracky",
    compatibilityDate: "2025-09-02",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    observability: {
      enabled: true,
    },
    env: {
      BETTER_AUTH_URL: bindings.text("http://localhost:3000"),
      DB: bindings.d1({
        name: "tracky-db",
        id: "852bbd0c-9ca3-4631-8ced-e0823dc1544a",
      }),
      MEDIA: bindings.r2({
        name: "tracky-media",
      }),
    },
  },
});
