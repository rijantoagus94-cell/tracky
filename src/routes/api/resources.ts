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

const bodySchema = z.object({
  entity: z.enum(["channel", "pillar", "template", "hashtagSet"]),
  workspaceId: z.string().min(1),
  id: z.string().optional(),
  data: z.record(z.unknown()),
});

export const Route = createFileRoute("/api/resources")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const user = await getSessionUser(typedEnv, request);
        if (!user) {
          return unauthorized();
        }
        const parsed = bodySchema.safeParse(await request.json());
        if (!parsed.success) {
          return jsonResponse({ error: "Invalid resource payload" }, 400);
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
        const { entity, workspaceId, data } = parsed.data;

        if (entity === "channel") {
          const id = uid("ch");
          await db.insert(schema.channels).values({
            id,
            workspaceId,
            platform: String(data.platform ?? "instagram"),
            name: String(data.name ?? "New Channel"),
            handle: String(data.handle ?? "@handle"),
            color: String(data.color ?? "#1A56F0"),
            weeklyGoal: Number(data.weeklyGoal ?? 3),
            sortOrder: Number(data.sortOrder ?? 99),
            createdAt: nowIso,
          });
          return jsonResponse({ id }, 201);
        }

        if (entity === "pillar") {
          const id = uid("pil");
          await db.insert(schema.contentPillars).values({
            id,
            workspaceId,
            name: String(data.name ?? "New Pillar"),
            color: String(data.color ?? "#1A56F0"),
            description: String(data.description ?? ""),
            createdAt: nowIso,
          });
          return jsonResponse({ id }, 201);
        }

        if (entity === "template") {
          const id = uid("tpl");
          await db.insert(schema.templates).values({
            id,
            workspaceId,
            pillarId: data.pillarId ? String(data.pillarId) : null,
            name: String(data.name ?? "New Template"),
            platform: String(data.platform ?? "general"),
            hookPattern: String(data.hookPattern ?? ""),
            bodyStructure: String(data.bodyStructure ?? ""),
            ctaPrompt: String(data.ctaPrompt ?? ""),
            createdAt: nowIso,
          });
          return jsonResponse({ id }, 201);
        }

        const id = uid("hs");
        await db.insert(schema.hashtagSets).values({
          id,
          workspaceId,
          pillarId: data.pillarId ? String(data.pillarId) : null,
          name: String(data.name ?? "Hashtag Set"),
          hashtags: String(data.hashtags ?? ""),
          createdAt: nowIso,
        });
        return jsonResponse({ id }, 201);
      },
      DELETE: async ({ request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const user = await getSessionUser(typedEnv, request);
        if (!user) {
          return unauthorized();
        }
        const url = new URL(request.url);
        const entity = url.searchParams.get("entity");
        const id = url.searchParams.get("id");
        const workspaceId = url.searchParams.get("workspaceId");
        if (!(entity && id && workspaceId)) {
          return jsonResponse({ error: "Missing query params" }, 400);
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
        if (entity === "channel") {
          await db.delete(schema.channels).where(eq(schema.channels.id, id));
        } else if (entity === "pillar") {
          await db
            .delete(schema.contentPillars)
            .where(eq(schema.contentPillars.id, id));
        } else if (entity === "template") {
          await db.delete(schema.templates).where(eq(schema.templates.id, id));
        } else if (entity === "hashtagSet") {
          await db
            .delete(schema.hashtagSets)
            .where(eq(schema.hashtagSets.id, id));
        }
        return jsonResponse({ ok: true });
      },
    },
  },
});
