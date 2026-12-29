import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// --- Better Auth tables ---

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .notNull()
    .default(false),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", {
    mode: "timestamp",
  }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", {
    mode: "timestamp",
  }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

// --- Tracky Domain tables ---

export const workspaces = sqliteTable("workspaces", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  timezone: text("timezone").notNull().default("UTC"),
  isDemo: integer("is_demo", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
});

export const channels = sqliteTable("channels", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  platform: text("platform").notNull(), // instagram | tiktok | x | linkedin | youtube | threads | bluesky | facebook
  name: text("name").notNull(),
  handle: text("handle").notNull(),
  color: text("color").notNull().default("#1A56F0"),
  weeklyGoal: integer("weekly_goal").notNull().default(3),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const contentPillars = sqliteTable("content_pillars", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  color: text("color").notNull().default("#1A56F0"),
  description: text("description").notNull().default(""),
  createdAt: text("created_at").notNull(),
});

export const ideaGroups = sqliteTable("idea_groups", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const mediaAssets = sqliteTable("media_assets", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  r2Key: text("r2_key").notNull(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull().default(0),
  tagsJson: text("tags_json").notNull().default("[]"),
  previewUrl: text("preview_url"),
  createdAt: text("created_at").notNull(),
});

export const ideas = sqliteTable("ideas", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  groupId: text("group_id")
    .notNull()
    .references(() => ideaGroups.id, { onDelete: "cascade" }),
  pillarId: text("pillar_id").references(() => contentPillars.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  tagsJson: text("tags_json").notNull().default("[]"),
  coverMediaId: text("cover_media_id").references(() => mediaAssets.id, {
    onDelete: "set null",
  }),
  coverUrl: text("cover_url"),
  convertedContentId: text("converted_content_id"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const contentItems = sqliteTable("content_items", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  sourceIdeaId: text("source_idea_id").references(() => ideas.id, {
    onDelete: "set null",
  }),
  pillarId: text("pillar_id").references(() => contentPillars.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  masterCaption: text("master_caption").notNull().default(""),
  status: text("status").notNull().default("draft"), // draft | ready | scheduled | posted
  scheduledAt: text("scheduled_at"), // ISO local datetime string YYYY-MM-DDTHH:mm
  tagsJson: text("tags_json").notNull().default("[]"),
  coverUrl: text("cover_url"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const channelTargets = sqliteTable("channel_targets", {
  id: text("id").primaryKey(),
  contentItemId: text("content_item_id")
    .notNull()
    .references(() => contentItems.id, { onDelete: "cascade" }),
  channelId: text("channel_id")
    .notNull()
    .references(() => channels.id, { onDelete: "cascade" }),
  captionOverride: text("caption_override"),
  hookOverride: text("hook_override"),
  hashtagsOverride: text("hashtags_override"),
  status: text("status").notNull().default("pending"), // pending | posted
  postedAt: text("posted_at"),
});

export const contentItemMedia = sqliteTable("content_item_media", {
  id: text("id").primaryKey(),
  contentItemId: text("content_item_id")
    .notNull()
    .references(() => contentItems.id, { onDelete: "cascade" }),
  mediaAssetId: text("media_asset_id")
    .notNull()
    .references(() => mediaAssets.id, { onDelete: "cascade" }),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  contentItemId: text("content_item_id").references(() => contentItems.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  priority: text("priority").notNull().default("medium"), // low | medium | high
  dueDate: text("due_date"), // YYYY-MM-DD
  status: text("status").notNull().default("open"), // open | done
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const templates = sqliteTable("templates", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  pillarId: text("pillar_id").references(() => contentPillars.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  platform: text("platform").notNull().default("general"),
  hookPattern: text("hook_pattern").notNull().default(""),
  bodyStructure: text("body_structure").notNull().default(""),
  ctaPrompt: text("cta_prompt").notNull().default(""),
  createdAt: text("created_at").notNull(),
});

export const hashtagSets = sqliteTable("hashtag_sets", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  pillarId: text("pillar_id").references(() => contentPillars.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  hashtags: text("hashtags").notNull(),
  createdAt: text("created_at").notNull(),
});
