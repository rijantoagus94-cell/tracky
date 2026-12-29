import { env } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import type { TrackyEnv } from "@/env";
import { uid } from "@/lib/utils";
import {
  assertWorkspaceAccess,
  getSessionUser,
  jsonResponse,
  unauthorized,
} from "@/lib/workspace-data";

const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
]);
const MAX_BYTES = 25 * 1024 * 1024;

export const Route = createFileRoute("/api/media")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const user = await getSessionUser(typedEnv, request);
        if (!user) {
          return unauthorized();
        }
        const formData = await request.formData();
        const workspaceId = String(formData.get("workspaceId") ?? "");
        const tagsRaw = String(formData.get("tags") ?? "");
        const file = formData.get("file");

        if (!(workspaceId && file instanceof File)) {
          return jsonResponse({ error: "Missing workspaceId or file" }, 400);
        }
        const allowed = await assertWorkspaceAccess(
          typedEnv,
          user.id,
          workspaceId
        );
        if (!allowed) {
          return jsonResponse({ error: "Forbidden" }, 403);
        }
        if (!ALLOWED_MIME.has(file.type)) {
          return jsonResponse(
            {
              error:
                "Unsupported file type. Allowed: PNG, JPG, WebP, GIF, SVG, MP4.",
            },
            400
          );
        }
        if (file.size > MAX_BYTES) {
          return jsonResponse({ error: "File exceeds 25 MB limit." }, 400);
        }

        const id = uid("med");
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/gu, "_");
        const r2Key = `${workspaceId}/${id}-${safeName}`;
        const bytes = await file.arrayBuffer();

        await typedEnv.MEDIA.put(r2Key, bytes, {
          httpMetadata: { contentType: file.type },
        });

        const tags = tagsRaw
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

        const db = getDb(typedEnv.DB);
        await db.insert(schema.mediaAssets).values({
          id,
          workspaceId,
          r2Key,
          filename: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          tagsJson: JSON.stringify(tags),
          previewUrl: null,
          createdAt: new Date().toISOString(),
        });

        return jsonResponse({ id, previewUrl: `/api/media/${id}` }, 201);
      },
      DELETE: async ({ request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const user = await getSessionUser(typedEnv, request);
        if (!user) {
          return unauthorized();
        }
        const url = new URL(request.url);
        const id = url.searchParams.get("id");
        const workspaceId = url.searchParams.get("workspaceId");
        if (!(id && workspaceId)) {
          return jsonResponse({ error: "Missing id or workspaceId" }, 400);
        }
        const allowed = await assertWorkspaceAccess(
          typedEnv,
          user.id,
          workspaceId
        );
        if (!allowed) {
          return jsonResponse({ error: "Forbidden" }, 403);
        }
        const db = getDb(typedEnv.DB);
        const rows = await db
          .select()
          .from(schema.mediaAssets)
          .where(eq(schema.mediaAssets.id, id))
          .limit(1);

        if (rows[0]?.r2Key && !rows[0].r2Key.startsWith("demo/")) {
          await typedEnv.MEDIA.delete(rows[0].r2Key).catch(() => undefined);
        }
        await db
          .delete(schema.mediaAssets)
          .where(eq(schema.mediaAssets.id, id));
        return jsonResponse({ ok: true });
      },
    },
  },
});
