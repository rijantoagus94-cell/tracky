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
  name: z.string().min(1).max(60),
  sortOrder: z.number().int().optional().default(99),
});

const patchSchema = z.object({
  id: z.string().min(1),
  workspaceId: z.string().min(1),
  name: z.string().min(1).max(60).optional(),
  sortOrder: z.number().int().optional(),
});

export const Route = createFileRoute("/api/idea-groups")({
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
          return jsonResponse({ error: "Invalid group payload" }, 400);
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
        const id = uid("grp");
        await db.insert(schema.ideaGroups).values({
          id,
          workspaceId: parsed.data.workspaceId,
          name: parsed.data.name,
          sortOrder: parsed.data.sortOrder,
          createdAt: new Date().toISOString(),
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
        const updates: Partial<typeof schema.ideaGroups.$inferInsert> = {};
        if (parsed.data.name !== undefined) {
          updates.name = parsed.data.name;
        }
        if (parsed.data.sortOrder !== undefined) {
          updates.sortOrder = parsed.data.sortOrder;
        }
        await db
          .update(schema.ideaGroups)
          .set(updates)
          .where(eq(schema.ideaGroups.id, parsed.data.id));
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
        await db.delete(schema.ideaGroups).where(eq(schema.ideaGroups.id, id));
        return jsonResponse({ ok: true });
      },
    },
  },
});
