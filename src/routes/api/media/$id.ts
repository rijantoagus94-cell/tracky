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
        if (asset.previewUrl?.startsWith("data:")) {
          const commaIndex = asset.previewUrl.indexOf(",");
          const payload = asset.previewUrl.slice(commaIndex + 1);
          const meta = asset.previewUrl.slice(5, commaIndex);
          if (meta.endsWith(";base64")) {
            const binary = atob(payload);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i += 1) {
              bytes[i] = binary.charCodeAt(i);
            }
            return new Response(bytes, {
              headers: {
                "Content-Type": asset.mimeType,
                "Cache-Control": "private, max-age=3600",
              },
            });
          }
          return new Response(decodeURIComponent(payload), {
            headers: {
              "Content-Type": asset.mimeType,
              "Cache-Control": "private, max-age=3600",
            },
          });
        }
        if (typedEnv.MEDIA) {
          const object = await typedEnv.MEDIA.get(asset.r2Key);
          if (object) {
            return new Response(object.body, {
              headers: {
                "Content-Type": asset.mimeType,
                "Cache-Control": "private, max-age=3600",
              },
            });
          }
        }
        return new Response("Object not found", { status: 404 });
      },
    },
  },
});
