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

const createSchema = z.object({
  workspaceId: z.string().min(1),
  groupId: z.string().min(1),
  pillarId: z.string().nullable().optional(),
  title: z.string().min(1).max(160),
  body: z.string().optional().default(""),
  tags: z.array(z.string()).optional().default([]),
  coverMediaId: z.string().nullable().optional(),
  coverUrl: z.string().nullable().optional(),
});

const patchSchema = z.object({
  id: z.string().min(1),
  workspaceId: z.string().min(1),
  groupId: z.string().optional(),
  pillarId: z.string().nullable().optional(),
  title: z.string().min(1).max(160).optional(),
  body: z.string().optional(),
  tags: z.array(z.string()).optional(),
  coverMediaId: z.string().nullable().optional(),
  coverUrl: z.string().nullable().optional(),
  sortOrder: z.number().int().optional(),
});

export const Route = createFileRoute("/api/ideas")({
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
          return jsonResponse({ error: "Invalid idea payload" }, 400);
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
        const id = uid("idea");
        await db.insert(schema.ideas).values({
          id,
          workspaceId: parsed.data.workspaceId,
          groupId: parsed.data.groupId,
          pillarId: parsed.data.pillarId ?? null,
          title: parsed.data.title,
          body: parsed.data.body,
          tagsJson: JSON.stringify(parsed.data.tags),
          coverMediaId: parsed.data.coverMediaId ?? null,
          coverUrl: parsed.data.coverUrl ?? null,
          convertedContentId: null,
          sortOrder: 0,
          createdAt: nowIso,
          updatedAt: nowIso,
        });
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
        const updates: Partial<typeof schema.ideas.$inferInsert> = {
          updatedAt: new Date().toISOString(),
        };
        if (parsed.data.groupId !== undefined) {
          updates.groupId = parsed.data.groupId;
        }
        if (parsed.data.pillarId !== undefined) {
          updates.pillarId = parsed.data.pillarId;
        }
        if (parsed.data.title !== undefined) {
          updates.title = parsed.data.title;
        }
        if (parsed.data.body !== undefined) {
          updates.body = parsed.data.body;
        }
        if (parsed.data.tags !== undefined) {
          updates.tagsJson = JSON.stringify(parsed.data.tags);
        }
        if (parsed.data.coverMediaId !== undefined) {
          updates.coverMediaId = parsed.data.coverMediaId;
        }
        if (parsed.data.coverUrl !== undefined) {
          updates.coverUrl = parsed.data.coverUrl;
        }
        if (parsed.data.sortOrder !== undefined) {
          updates.sortOrder = parsed.data.sortOrder;
        }
        await db
          .update(schema.ideas)
          .set(updates)
          .where(eq(schema.ideas.id, parsed.data.id));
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
        await db.delete(schema.ideas).where(eq(schema.ideas.id, id));
        return jsonResponse({ ok: true });
      },
    },
  },
});
