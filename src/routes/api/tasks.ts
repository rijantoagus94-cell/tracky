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
  contentItemId: z.string().nullable().optional(),
  title: z.string().min(1).max(200),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  dueDate: z.string().nullable().optional(),
});

const patchSchema = z.object({
  id: z.string().min(1),
  workspaceId: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  dueDate: z.string().nullable().optional(),
  status: z.enum(["open", "done"]).optional(),
  contentItemId: z.string().nullable().optional(),
});

export const Route = createFileRoute("/api/tasks")({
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
          return jsonResponse({ error: "Invalid task payload" }, 400);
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
        const id = uid("tsk");
        await db.insert(schema.tasks).values({
          id,
          workspaceId: parsed.data.workspaceId,
          contentItemId: parsed.data.contentItemId ?? null,
          title: parsed.data.title,
          priority: parsed.data.priority,
          dueDate: parsed.data.dueDate ?? null,
          status: "open",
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
        const updates: Partial<typeof schema.tasks.$inferInsert> = {
          updatedAt: new Date().toISOString(),
        };
        if (parsed.data.title !== undefined) {
          updates.title = parsed.data.title;
        }
        if (parsed.data.priority !== undefined) {
          updates.priority = parsed.data.priority;
        }
        if (parsed.data.dueDate !== undefined) {
          updates.dueDate = parsed.data.dueDate;
        }
        if (parsed.data.status !== undefined) {
          updates.status = parsed.data.status;
        }
        if (parsed.data.contentItemId !== undefined) {
          updates.contentItemId = parsed.data.contentItemId;
        }
        await db
          .update(schema.tasks)
          .set(updates)
          .where(eq(schema.tasks.id, parsed.data.id));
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
        await db.delete(schema.tasks).where(eq(schema.tasks.id, id));
        return jsonResponse({ ok: true });
      },
    },
  },
});
