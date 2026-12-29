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
  loadWorkspaceSnapshot,
  unauthorized,
} from "@/lib/workspace-data";

const createSchema = z.object({
  name: z.string().min(1).max(80),
  timezone: z.string().min(1).max(64).default("UTC"),
});

const patchSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80).optional(),
  timezone: z.string().min(1).max(64).optional(),
});

export const Route = createFileRoute("/api/workspace")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const user = await getSessionUser(typedEnv, request);
        if (!user) {
          return unauthorized();
        }
        const url = new URL(request.url);
        const workspaceId = url.searchParams.get("workspaceId");
        const snapshot = await loadWorkspaceSnapshot(
          typedEnv,
          user,
          workspaceId
        );
        return jsonResponse(snapshot);
      },
      POST: async ({ request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const user = await getSessionUser(typedEnv, request);
        if (!user) {
          return unauthorized();
        }
        const parsed = createSchema.safeParse(await request.json());
        if (!parsed.success) {
          return jsonResponse({ error: "Invalid workspace payload" }, 400);
        }
        const db = getDb(typedEnv.DB);
        const nowIso = new Date().toISOString();
        const wid = uid("ws");

        await db.insert(schema.workspaces).values({
          id: wid,
          ownerId: user.id,
          name: parsed.data.name,
          timezone: parsed.data.timezone,
          isDemo: false,
          createdAt: nowIso,
        });

        await db.insert(schema.ideaGroups).values([
          {
            id: uid("grp"),
            workspaceId: wid,
            name: "Unassigned",
            sortOrder: 0,
            createdAt: nowIso,
          },
          {
            id: uid("grp"),
            workspaceId: wid,
            name: "To Do",
            sortOrder: 1,
            createdAt: nowIso,
          },
          {
            id: uid("grp"),
            workspaceId: wid,
            name: "In Progress",
            sortOrder: 2,
            createdAt: nowIso,
          },
          {
            id: uid("grp"),
            workspaceId: wid,
            name: "Done",
            sortOrder: 3,
            createdAt: nowIso,
          },
        ]);

        await db.insert(schema.contentPillars).values([
          {
            id: uid("pil"),
            workspaceId: wid,
            name: "Education",
            color: "#1A56F0",
            description: "Helpful tutorials and guides.",
            createdAt: nowIso,
          },
          {
            id: uid("pil"),
            workspaceId: wid,
            name: "Behind the Scenes",
            color: "#0891B2",
            description: "Process and workflow stories.",
            createdAt: nowIso,
          },
          {
            id: uid("pil"),
            workspaceId: wid,
            name: "Promotion",
            color: "#7C3AED",
            description: "Launches and offers.",
            createdAt: nowIso,
          },
        ]);

        const snapshot = await loadWorkspaceSnapshot(typedEnv, user, wid);
        return jsonResponse(snapshot, 201);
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
          parsed.data.id
        );
        if (!allowed) {
          return jsonResponse({ error: "Forbidden" }, 403);
        }
        const db = getDb(typedEnv.DB);
        const updates: Partial<typeof schema.workspaces.$inferInsert> = {};
        if (parsed.data.name !== undefined) {
          updates.name = parsed.data.name;
        }
        if (parsed.data.timezone !== undefined) {
          updates.timezone = parsed.data.timezone;
        }
        await db
          .update(schema.workspaces)
          .set(updates)
          .where(eq(schema.workspaces.id, parsed.data.id));
        return jsonResponse({ ok: true });
      },
    },
  },
});
