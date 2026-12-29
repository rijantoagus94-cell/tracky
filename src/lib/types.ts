export interface SessionUser {
  email: string;
  id: string;
  name: string;
}

export interface WorkspaceDTO {
  createdAt: string;
  id: string;
  isDemo: boolean;
  name: string;
  ownerId: string;
  timezone: string;
}

export interface ChannelDTO {
  color: string;
  createdAt: string;
  handle: string;
  id: string;
  name: string;
  platform: string;
  sortOrder: number;
  weeklyGoal: number;
  workspaceId: string;
}

export interface ContentPillarDTO {
  color: string;
  createdAt: string;
  description: string;
  id: string;
  name: string;
  workspaceId: string;
}

export interface IdeaGroupDTO {
  createdAt: string;
  id: string;
  name: string;
  sortOrder: number;
  workspaceId: string;
}

export interface IdeaDTO {
  body: string;
  convertedContentId: string | null;
  coverMediaId: string | null;
  coverUrl: string | null;
  createdAt: string;
  groupId: string;
  id: string;
  pillarId: string | null;
  sortOrder: number;
  tags: string[];
  title: string;
  updatedAt: string;
  workspaceId: string;
}

export interface ChannelTargetDTO {
  captionOverride: string | null;
  channelId: string;
  contentItemId: string;
  hashtagsOverride: string | null;
  hookOverride: string | null;
  id: string;
  postedAt: string | null;
  status: string;
}

export interface ContentItemDTO {
  coverUrl: string | null;
  createdAt: string;
  id: string;
  masterCaption: string;
  mediaAssetIds: string[];
  pillarId: string | null;
  scheduledAt: string | null;
  sourceIdeaId: string | null;
  status: string;
  tags: string[];
  targets: ChannelTargetDTO[];
  title: string;
  updatedAt: string;
  workspaceId: string;
}

export interface TaskDTO {
  contentItemId: string | null;
  createdAt: string;
  dueDate: string | null;
  id: string;
  priority: string;
  status: string;
  title: string;
  updatedAt: string;
  workspaceId: string;
}

export interface TemplateDTO {
  bodyStructure: string;
  createdAt: string;
  ctaPrompt: string;
  hookPattern: string;
  id: string;
  name: string;
  pillarId: string | null;
  platform: string;
  workspaceId: string;
}

export interface HashtagSetDTO {
  createdAt: string;
  hashtags: string;
  id: string;
  name: string;
  pillarId: string | null;
  workspaceId: string;
}

export interface MediaAssetDTO {
  createdAt: string;
  filename: string;
  id: string;
  mimeType: string;
  previewUrl: string | null;
  r2Key: string;
  sizeBytes: number;
  tags: string[];
  workspaceId: string;
}

export interface WorkspaceSnapshot {
  activeWorkspace: WorkspaceDTO;
  channels: ChannelDTO[];
  contentItems: ContentItemDTO[];
  hashtagSets: HashtagSetDTO[];
  ideaGroups: IdeaGroupDTO[];
  ideas: IdeaDTO[];
  mediaAssets: MediaAssetDTO[];
  pillars: ContentPillarDTO[];
  tasks: TaskDTO[];
  templates: TemplateDTO[];
  user: SessionUser;
  workspaces: WorkspaceDTO[];
}
