import { env } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";
import { getDb } from "@/db";
import type { TrackyEnv } from "@/env";
import { createAuth } from "@/lib/auth";
import { seedWorkspaceForUser } from "@/lib/seed";

const DEMO_EMAIL = "demo@tracky.app";
const DEMO_PASSWORD = "TrackyDemoPassword123!";
const DEMO_NAME = "Alex Morgan";

export const Route = createFileRoute("/api/demo")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const auth = createAuth(typedEnv, request.url);
        const db = getDb(typedEnv.DB);

        // Try sign in first; if user does not exist, sign up
        let authRes: Response;
        try {
          authRes = await auth.api.signInEmail({
            body: { email: DEMO_EMAIL, password: DEMO_PASSWORD },
            asResponse: true,
          });
          if (!authRes.ok) {
            authRes = await auth.api.signUpEmail({
              body: {
                email: DEMO_EMAIL,
                password: DEMO_PASSWORD,
                name: DEMO_NAME,
              },
              asResponse: true,
            });
          }
        } catch {
          authRes = await auth.api.signUpEmail({
            body: {
              email: DEMO_EMAIL,
              password: DEMO_PASSWORD,
              name: DEMO_NAME,
            },
            asResponse: true,
          });
        }

        if (!authRes.ok) {
          const text = await authRes.text();
          return new Response(
            JSON.stringify({ error: "Demo login failed", details: text }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            }
          );
        }

        const cloned = authRes.clone();
        const data = (await cloned.json().catch(() => null)) as {
          user?: { id: string };
        } | null;

        if (data?.user?.id) {
          await seedWorkspaceForUser(db, data.user.id, {
            isDemo: true,
            name: "Tracky Studio",
          });
        }

        const headers = new Headers();
        headers.set("Content-Type", "application/json");
        const setCookie = authRes.headers.get("set-cookie");
        if (setCookie) {
          headers.set("Set-Cookie", setCookie);
        }

        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers,
        });
      },
    },
  },
});
