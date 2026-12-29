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
        id: "00000000-0000-0000-0000-000000000000",
      }),
      MEDIA: bindings.r2({
        name: "tracky-media",
      }),
    },
  },
});
