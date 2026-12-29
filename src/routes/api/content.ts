import { env } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { z } from "zod";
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

const targetSchema = z.object({
  channelId: z.string().min(1),
  captionOverride: z.string().nullable().optional(),
  hookOverride: z.string().nullable().optional(),
  hashtagsOverride: z.string().nullable().optional(),
  status: z.enum(["pending", "posted"]).optional().default("pending"),
});

const createSchema = z.object({
  workspaceId: z.string().min(1),
  pillarId: z.string().nullable().optional(),
  title: z.string().min(1).max(160),
  masterCaption: z.string().optional().default(""),
  status: z
    .enum(["draft", "ready", "scheduled", "posted"])
    .optional()
    .default("draft"),
  scheduledAt: z.string().nullable().optional(),
  tags: z.array(z.string()).optional().default([]),
  coverUrl: z.string().nullable().optional(),
  targets: z.array(targetSchema).optional().default([]),
  mediaAssetIds: z.array(z.string()).optional().default([]),
});

const patchSchema = z.object({
  id: z.string().min(1),
  workspaceId: z.string().min(1),
  pillarId: z.string().nullable().optional(),
  title: z.string().min(1).max(160).optional(),
  masterCaption: z.string().optional(),
  status: z.enum(["draft", "ready", "scheduled", "posted"]).optional(),
  scheduledAt: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
  coverUrl: z.string().nullable().optional(),
  targets: z.array(targetSchema).optional(),
  mediaAssetIds: z.array(z.string()).optional(),
});

export const Route = createFileRoute("/api/content")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const user = await getSessionUser(typedEnv, request);
        if (!user) {
          return unauthorized();
        }
        const parsed = createSchema.safeParse(await request.json());
        if (!parsed.success) {
          return jsonResponse({ error: "Invalid content payload" }, 400);
        }
        const allowed = await assertWorkspaceAccess(
          typedEnv,
          user.id,
          parsed.data.workspaceId
        );
        if (!allowed) {
          return jsonResponse({ error: "Forbidden" }, 403);
        }
        const db = getDb(typedEnv.DB);
        const nowIso = new Date().toISOString();
        const id = uid("ci");

        await db.insert(schema.contentItems).values({
          id,
          workspaceId: parsed.data.workspaceId,
          sourceIdeaId: null,
          pillarId: parsed.data.pillarId ?? null,
          title: parsed.data.title,
          masterCaption: parsed.data.masterCaption,
          status: parsed.data.status,
          scheduledAt: parsed.data.scheduledAt ?? null,
          tagsJson: JSON.stringify(parsed.data.tags),
          coverUrl: parsed.data.coverUrl ?? null,
          createdAt: nowIso,
          updatedAt: nowIso,
        });

        for (const t of parsed.data.targets) {
          await db.insert(schema.channelTargets).values({
            id: uid("tgt"),
            contentItemId: id,
            channelId: t.channelId,
            captionOverride: t.captionOverride ?? null,
            hookOverride: t.hookOverride ?? null,
            hashtagsOverride: t.hashtagsOverride ?? null,
            status: t.status,
            postedAt: t.status === "posted" ? nowIso : null,
          });
        }

        for (const [idx, mediaAssetId] of parsed.data.mediaAssetIds.entries()) {
          await db.insert(schema.contentItemMedia).values({
            id: uid("cim"),
            contentItemId: id,
            mediaAssetId,
            sortOrder: idx,
          });
        }

        return jsonResponse({ id }, 201);
      },
      PATCH: async ({ request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const user = await getSessionUser(typedEnv, request);
        if (!user) {
          return unauthorized();
        }
        const parsed = patchSchema.safeParse(await request.json());
        if (!parsed.success) {
          return jsonResponse({ error: "Invalid update payload" }, 400);
        }
        const allowed = await assertWorkspaceAccess(
          typedEnv,
          user.id,
          parsed.data.workspaceId
        );
        if (!allowed) {
          return jsonResponse({ error: "Forbidden" }, 403);
        }
        const db = getDb(typedEnv.DB);
        const nowIso = new Date().toISOString();
        const updates: Partial<typeof schema.contentItems.$inferInsert> = {
          updatedAt: nowIso,
        };
        if (parsed.data.pillarId !== undefined) {
          updates.pillarId = parsed.data.pillarId;
        }
        if (parsed.data.title !== undefined) {
          updates.title = parsed.data.title;
        }
        if (parsed.data.masterCaption !== undefined) {
          updates.masterCaption = parsed.data.masterCaption;
        }
        if (parsed.data.status !== undefined) {
          updates.status = parsed.data.status;
        }
        if (parsed.data.scheduledAt !== undefined) {
          updates.scheduledAt = parsed.data.scheduledAt;
        }
        if (parsed.data.tags !== undefined) {
          updates.tagsJson = JSON.stringify(parsed.data.tags);
        }
        if (parsed.data.coverUrl !== undefined) {
          updates.coverUrl = parsed.data.coverUrl;
        }

        await db
          .update(schema.contentItems)
          .set(updates)
          .where(eq(schema.contentItems.id, parsed.data.id));

        if (parsed.data.targets !== undefined) {
          await db
            .delete(schema.channelTargets)
            .where(eq(schema.channelTargets.contentItemId, parsed.data.id));
          for (const t of parsed.data.targets) {
            await db.insert(schema.channelTargets).values({
              id: uid("tgt"),
              contentItemId: parsed.data.id,
              channelId: t.channelId,
              captionOverride: t.captionOverride ?? null,
              hookOverride: t.hookOverride ?? null,
              hashtagsOverride: t.hashtagsOverride ?? null,
              status: t.status,
              postedAt: t.status === "posted" ? nowIso : null,
            });
          }
        }

        if (parsed.data.mediaAssetIds !== undefined) {
          await db
            .delete(schema.contentItemMedia)
            .where(eq(schema.contentItemMedia.contentItemId, parsed.data.id));
          for (const [
            idx,
            mediaAssetId,
          ] of parsed.data.mediaAssetIds.entries()) {
            await db.insert(schema.contentItemMedia).values({
              id: uid("cim"),
              contentItemId: parsed.data.id,
              mediaAssetId,
              sortOrder: idx,
            });
          }
        }

        return jsonResponse({ ok: true });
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
        await db
          .delete(schema.contentItems)
          .where(eq(schema.contentItems.id, id));
        return jsonResponse({ ok: true });
      },
    },
  },
});
