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
]);
const MAX_BYTES = 2 * 1024 * 1024;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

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

        if (!workspaceId || !(file instanceof File)) {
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
                "Unsupported file type. Allowed: PNG, JPG, WebP, GIF, SVG.",
            },
            400
          );
        }
        if (file.size > MAX_BYTES) {
          return jsonResponse(
            { error: "File exceeds 2 MB limit (free D1 storage tier)." },
            400
          );
        }

        const id = uid("med");
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/gu, "_");
        const storageKey = `d1/${workspaceId}/${id}-${safeName}`;
        const bytes = await file.arrayBuffer();
        const previewUrl = `data:${file.type};base64,${arrayBufferToBase64(bytes)}`;

        const tags = tagsRaw
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

        const db = getDb(typedEnv.DB);
        await db.insert(schema.mediaAssets).values({
          id,
          workspaceId,
          r2Key: storageKey,
          filename: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          tagsJson: JSON.stringify(tags),
          previewUrl,
          createdAt: new Date().toISOString(),
        });

        return jsonResponse({ id, previewUrl }, 201);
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
        await db.delete(schema.mediaAssets).where(eq(schema.mediaAssets.id, id));
        return jsonResponse({ ok: true });
      },
    },
  },
});
