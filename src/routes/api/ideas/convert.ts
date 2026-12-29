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

const convertSchema = z.object({
  ideaId: z.string().min(1),
  workspaceId: z.string().min(1),
  channelIds: z.array(z.string()).optional().default([]),
});

export const Route = createFileRoute("/api/ideas/convert")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const typedEnv = env as unknown as TrackyEnv;
        const user = await getSessionUser(typedEnv, request);
        if (!user) {
          return unauthorized();
        }
        const parsed = convertSchema.safeParse(await request.json());
        if (!parsed.success) {
          return jsonResponse({ error: "Invalid convert payload" }, 400);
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
        const rows = await db
          .select()
          .from(schema.ideas)
          .where(eq(schema.ideas.id, parsed.data.ideaId))
          .limit(1);

        if (rows.length === 0) {
          return jsonResponse({ error: "Idea not found" }, 404);
        }

        const [idea] = rows;
        if (idea.convertedContentId) {
          return jsonResponse({ contentItemId: idea.convertedContentId });
        }

        const nowIso = new Date().toISOString();
        const contentItemId = uid("ci");

        await db.insert(schema.contentItems).values({
          id: contentItemId,
          workspaceId: idea.workspaceId,
          sourceIdeaId: idea.id,
          pillarId: idea.pillarId,
          title: idea.title,
          masterCaption: idea.body,
          status: "draft",
          scheduledAt: null,
          tagsJson: idea.tagsJson,
          coverUrl: idea.coverUrl,
          createdAt: nowIso,
          updatedAt: nowIso,
        });

        if (parsed.data.channelIds.length > 0) {
          await db.insert(schema.channelTargets).values(
            parsed.data.channelIds.map((channelId) => ({
              id: uid("tgt"),
              contentItemId,
              channelId,
              captionOverride: null,
              hookOverride: null,
              hashtagsOverride: null,
              status: "pending",
              postedAt: null,
            }))
          );
        }

        if (idea.coverMediaId) {
          await db.insert(schema.contentItemMedia).values({
            id: uid("cim"),
            contentItemId,
            mediaAssetId: idea.coverMediaId,
            sortOrder: 0,
          });
        }

        await db
          .update(schema.ideas)
          .set({ convertedContentId: contentItemId, updatedAt: nowIso })
          .where(eq(schema.ideas.id, idea.id));

        return jsonResponse({ contentItemId }, 201);
      },
    },
  },
});
