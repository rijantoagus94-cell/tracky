import { env } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import type { TrackyEnv } from "@/env";
import { assertWorkspaceAccess, getSessionUser } from "@/lib/workspace-data";

export const Route = createFileRoute("/api/media/$id")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const user = await getSessionUser(typedEnv, request);
        if (!user) {
          return new Response("Unauthorized", { status: 401 });
        }
        const db = getDb(typedEnv.DB);
        const rows = await db
          .select()
          .from(schema.mediaAssets)
          .where(eq(schema.mediaAssets.id, params.id))
          .limit(1);
        const [asset] = rows;
        if (!asset) {
          return new Response("Not found", { status: 404 });
        }
        const allowed = await assertWorkspaceAccess(
          typedEnv,
          user.id,
          asset.workspaceId
        );
        if (!allowed) {
          return new Response("Forbidden", { status: 403 });
        }
        const object = await typedEnv.MEDIA.get(asset.r2Key);
        if (!object) {
          return new Response("Object not found", { status: 404 });
        }
        return new Response(object.body, {
          headers: {
            "Content-Type": asset.mimeType,
            "Cache-Control": "private, max-age=3600",
          },
        });
      },
    },
  },
});
