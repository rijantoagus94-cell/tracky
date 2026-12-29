import { env } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";
import type { TrackyEnv } from "@/env";
import { createAuth } from "@/lib/auth";

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const auth = createAuth(env as unknown as TrackyEnv, request.url);
        return auth.handler(request);
      },
      POST: ({ request }) => {
        const auth = createAuth(env as unknown as TrackyEnv, request.url);
        return auth.handler(request);
      },
    },
  },
});
