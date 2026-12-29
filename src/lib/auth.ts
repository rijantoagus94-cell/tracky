import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import type { TrackyEnv } from "@/env";

export function createAuth(env: TrackyEnv, requestUrl?: string) {
  const db = getDb(env.DB);
  const origin = requestUrl
    ? new URL(requestUrl).origin
    : env.BETTER_AUTH_URL || "http://localhost:3000";

  return betterAuth({
    secret:
      env.BETTER_AUTH_SECRET ||
      "tracky-local-dev-secret-change-in-production-32chars",
    baseURL: origin,
    database: drizzleAdapter(db, {
      provider: "sqlite",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
    },
    trustedOrigins: [origin, "http://localhost:3000", "http://127.0.0.1:3000"],
  });
}
