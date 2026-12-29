import { asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import type { TrackyEnv } from "@/env";
import { createAuth } from "@/lib/auth";
import { seedWorkspaceForUser } from "@/lib/seed";
import type { SessionUser, WorkspaceSnapshot } from "@/lib/types";
import { safeParseTags } from "@/lib/utils";

export async function getSessionUser(
  env: TrackyEnv,
  request: Request
): Promise<SessionUser | null> {
  const auth = createAuth(env, request.url);
  const result = await auth.api.getSession({ headers: request.headers });
  if (!result?.user) {
    return null;
  }
  return {
    id: result.user.id,
    name: result.user.name,
    email: result.user.email,
  };
}

export async function assertWorkspaceAccess(
  env: TrackyEnv,
  userId: string,
  workspaceId: string
): Promise<boolean> {
  const db = getDb(env.DB);
  const rows = await db
    .select({ id: schema.workspaces.id })
    .from(schema.workspaces)
    .where(eq(schema.workspaces.id, workspaceId))
    .limit(1);
  if (rows.length === 0) {
    return false;
  }
  const full = await db
    .select({ ownerId: schema.workspaces.ownerId })
    .from(schema.workspaces)
    .where(eq(schema.workspaces.id, workspaceId))
    .limit(1);
  return full[0]?.ownerId === userId;
}

export async function loadWorkspaceSnapshot(
  env: TrackyEnv,
  user: SessionUser,
  requestedWorkspaceId?: string | null
): Promise<WorkspaceSnapshot> {
  const db = getDb(env.DB);

  let userWorkspaces = await db
    .select()
    .from(schema.workspaces)
    .where(eq(schema.workspaces.ownerId, user.id))
    .orderBy(asc(schema.workspaces.createdAt));

  if (userWorkspaces.length === 0) {
    await seedWorkspaceForUser(db, user.id, {
      name: `${user.name.split(" ")[0] || "My"}'s Studio`,
      isDemo: user.email === "demo@tracky.app",
    });
    userWorkspaces = await db
      .select()
      .from(schema.workspaces)
      .where(eq(schema.workspaces.ownerId, user.id))
      .orderBy(asc(schema.workspaces.createdAt));
  }

  const activeWorkspace =
    userWorkspaces.find((w) => w.id === requestedWorkspaceId) ??
    userWorkspaces[0];
  const wid = activeWorkspace.id;

  const [
    channels,
    pillars,
    ideaGroups,
    rawIdeas,
    rawContent,
    rawTasks,
    templates,
    hashtagSets,
    rawMedia,
  ] = await Promise.all([
    db
      .select()
      .from(schema.channels)
      .where(eq(schema.channels.workspaceId, wid))
      .orderBy(asc(schema.channels.sortOrder), asc(schema.channels.createdAt)),
    db
      .select()
      .from(schema.contentPillars)
      .where(eq(schema.contentPillars.workspaceId, wid))
      .orderBy(asc(schema.contentPillars.createdAt)),
    db
      .select()
      .from(schema.ideaGroups)
      .where(eq(schema.ideaGroups.workspaceId, wid))
      .orderBy(
        asc(schema.ideaGroups.sortOrder),
        asc(schema.ideaGroups.createdAt)
      ),
    db
      .select()
      .from(schema.ideas)
      .where(eq(schema.ideas.workspaceId, wid))
      .orderBy(asc(schema.ideas.sortOrder), desc(schema.ideas.createdAt)),
    db
      .select()
      .from(schema.contentItems)
      .where(eq(schema.contentItems.workspaceId, wid))
      .orderBy(
        asc(schema.contentItems.scheduledAt),
        desc(schema.contentItems.createdAt)
      ),
    db
      .select()
      .from(schema.tasks)
      .where(eq(schema.tasks.workspaceId, wid))
      .orderBy(
        asc(schema.tasks.status),
        asc(schema.tasks.dueDate),
        desc(schema.tasks.createdAt)
      ),
    db
      .select()
      .from(schema.templates)
      .where(eq(schema.templates.workspaceId, wid))
      .orderBy(desc(schema.templates.createdAt)),
    db
      .select()
      .from(schema.hashtagSets)
      .where(eq(schema.hashtagSets.workspaceId, wid))
      .orderBy(desc(schema.hashtagSets.createdAt)),
    db
      .select()
      .from(schema.mediaAssets)
      .where(eq(schema.mediaAssets.workspaceId, wid))
      .orderBy(desc(schema.mediaAssets.createdAt)),
  ]);

  const contentIds = rawContent.map((c) => c.id);
  const [targets, mediaLinks] =
    contentIds.length > 0
      ? await Promise.all([
          db
            .select()
            .from(schema.channelTargets)
            .where(inArray(schema.channelTargets.contentItemId, contentIds)),
          db
            .select()
            .from(schema.contentItemMedia)
            .where(inArray(schema.contentItemMedia.contentItemId, contentIds)),
        ])
      : [[], []];

  return {
    user,
    workspaces: userWorkspaces,
    activeWorkspace,
    channels,
    pillars,
    ideaGroups,
    ideas: rawIdeas.map((item) => ({
      id: item.id,
      workspaceId: item.workspaceId,
      groupId: item.groupId,
      pillarId: item.pillarId,
      title: item.title,
      body: item.body,
      tags: safeParseTags(item.tagsJson),
      coverMediaId: item.coverMediaId,
      coverUrl: item.coverUrl,
      convertedContentId: item.convertedContentId,
      sortOrder: item.sortOrder,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    })),
    contentItems: rawContent.map((item) => ({
      id: item.id,
      workspaceId: item.workspaceId,
      sourceIdeaId: item.sourceIdeaId,
      pillarId: item.pillarId,
      title: item.title,
      masterCaption: item.masterCaption,
      status: item.status,
      scheduledAt: item.scheduledAt,
      tags: safeParseTags(item.tagsJson),
      coverUrl: item.coverUrl,
      targets: targets.filter((t) => t.contentItemId === item.id),
      mediaAssetIds: mediaLinks
        .filter((m) => m.contentItemId === item.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((m) => m.mediaAssetId),
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    })),
    tasks: rawTasks,
    templates,
    hashtagSets,
    mediaAssets: rawMedia.map((m) => ({
      id: m.id,
      workspaceId: m.workspaceId,
      r2Key: m.r2Key,
      filename: m.filename,
      mimeType: m.mimeType,
      sizeBytes: m.sizeBytes,
      tags: safeParseTags(m.tagsJson),
      previewUrl: m.previewUrl || `/api/media/${m.id}`,
      createdAt: m.createdAt,
    })),
  };
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function unauthorized(): Response {
  return jsonResponse({ error: "Unauthorized" }, 401);
}
