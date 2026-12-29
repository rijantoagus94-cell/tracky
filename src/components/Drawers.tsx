import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Hash,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import type {
  ChannelTargetDTO,
  ContentItemDTO,
  IdeaDTO,
  TaskDTO,
  WorkspaceSnapshot,
} from "@/lib/types";
import { CONTENT_STATUSES, getPlatformMeta } from "@/lib/utils";

interface IdeaModalProps {
  data: WorkspaceSnapshot;
  defaultGroupId?: string;
  idea: IdeaDTO | null;
  onClose: () => void;
  onConvert: (idea: IdeaDTO) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onSave: (payload: {
    body: string;
    coverMediaId: string | null;
    coverUrl: string | null;
    groupId: string;
    id?: string;
    pillarId: string | null;
    tags: string[];
    title: string;
  }) => Promise<void>;
}

export function IdeaModal({
  data,
  idea,
  defaultGroupId,
  onClose,
  onSave,
  onDelete,
  onConvert,
}: IdeaModalProps) {
  const [title, setTitle] = useState(idea?.title ?? "");
  const [body, setBody] = useState(idea?.body ?? "");
  const [groupId, setGroupId] = useState(
    idea?.groupId ?? defaultGroupId ?? data.ideaGroups[0]?.id ?? ""
  );
  const [pillarId, setPillarId] = useState(idea?.pillarId ?? "");
  const [tagsText, setTagsText] = useState(idea?.tags.join(", ") ?? "");
  const [coverMediaId, setCoverMediaId] = useState(idea?.coverMediaId ?? "");
  const [coverUrl, setCoverUrl] = useState(idea?.coverUrl ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      return;
    }
    setSaving(true);
    try {
      await onSave({
        id: idea?.id,
        title: title.trim(),
        body,
        groupId,
        pillarId: pillarId || null,
        tags: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        coverMediaId: coverMediaId || null,
        coverUrl: coverUrl || null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
      <div className="tracky-modal-in w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-float)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-base font-bold text-[var(--text)]">
            {idea ? "Edit Idea" : "New Idea"}
          </h2>
          <button
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)]"
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          className="tracky-scroll max-h-[80vh] space-y-4 overflow-y-auto p-5"
          onSubmit={handleSubmit}
        >
          <div>
            <label
              className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              htmlFor="idea-title"
            >
              Title
            </label>
            <input
              className="tracky-input"
              id="idea-title"
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 5-slide carousel: Weekly batching"
              required
              value={title}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
                htmlFor="idea-group"
              >
                Idea Group
              </label>
              <select
                className="tracky-input"
                id="idea-group"
                onChange={(e) => setGroupId(e.target.value)}
                value={groupId}
              >
                {data.ideaGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
                htmlFor="idea-pillar"
              >
                Content Pillar
              </label>
              <select
                className="tracky-input"
                id="idea-pillar"
                onChange={(e) => setPillarId(e.target.value)}
                value={pillarId}
              >
                <option value="">None</option>
                {data.pillars.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              htmlFor="idea-body"
            >
              Notes & Concept
            </label>
            <textarea
              className="tracky-input min-h-[110px]"
              id="idea-body"
              onChange={(e) => setBody(e.target.value)}
              placeholder="Outline the hook, key points, visual direction, or links..."
              value={body}
            />
          </div>

          <div>
            <label
              className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              htmlFor="idea-tags"
            >
              Tags (comma-separated)
            </label>
            <input
              className="tracky-input"
              id="idea-tags"
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="carousel, hooks, launch"
              value={tagsText}
            />
          </div>

          {data.mediaAssets.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                Cover Media (optional)
              </p>
              <div className="grid grid-cols-4 gap-2">
                {data.mediaAssets.slice(0, 8).map((m) => {
                  const selected = coverMediaId === m.id;
                  const src = m.previewUrl ?? `/api/media/${m.id}`;
                  return (
                    <button
                      className={`h-14 cursor-pointer overflow-hidden rounded-lg border-2 transition ${
                        selected
                          ? "border-[var(--brand-solid)]"
                          : "border-transparent hover:border-[var(--border-strong)]"
                      }`}
                      key={m.id}
                      onClick={() => {
                        if (selected) {
                          setCoverMediaId("");
                          setCoverUrl("");
                        } else {
                          setCoverMediaId(m.id);
                          setCoverUrl(src);
                        }
                      }}
                      type="button"
                    >
                      <img
                        alt={m.filename}
                        className="h-full w-full object-cover"
                        src={src}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <div className="flex items-center gap-2">
              {idea && (
                <button
                  className="flex cursor-pointer items-center gap-1 rounded-xl border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10"
                  onClick={async () => {
                    await onDelete(idea.id);
                    onClose();
                  }}
                  type="button"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
              {idea && !idea.convertedContentId && (
                <button
                  className="flex cursor-pointer items-center gap-1 rounded-xl border border-[var(--brand-solid)]/40 px-3 py-2 text-xs font-semibold text-[var(--brand-solid)] hover:bg-[var(--brand-soft)]"
                  onClick={async () => {
                    await onConvert(idea);
                    onClose();
                  }}
                  type="button"
                >
                  Convert to Content
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
              {idea?.convertedContentId && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Already converted
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                className="cursor-pointer rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold"
                onClick={onClose}
                type="button"
              >
                Cancel
              </button>
              <button
                className="tracky-gradient-btn cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-60"
                disabled={saving}
                type="submit"
              >
                {saving ? "Saving..." : "Save Idea"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ContentModalProps {
  data: WorkspaceSnapshot;
  defaultDate?: string | null;
  defaultStatus?: string;
  item: ContentItemDTO | null;
  onAddSubtask: (contentItemId: string, title: string) => Promise<void>;
  onClose: () => void;
  onCopy: (text: string) => void;
  onDelete: (id: string) => Promise<void>;
  onSave: (payload: {
    coverUrl: string | null;
    id?: string;
    masterCaption: string;
    mediaAssetIds: string[];
    pillarId: string | null;
    scheduledAt: string | null;
    status: string;
    tags: string[];
    targets: Array<{
      captionOverride: string | null;
      channelId: string;
      hashtagsOverride: string | null;
      hookOverride: string | null;
      status: "pending" | "posted";
    }>;
    title: string;
  }) => Promise<void>;
  onToggleTask: (task: TaskDTO) => Promise<void>;
}

export function ContentModal({
  data,
  item,
  defaultStatus,
  defaultDate,
  onClose,
  onSave,
  onDelete,
  onCopy,
  onToggleTask,
  onAddSubtask,
}: ContentModalProps) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [masterCaption, setMasterCaption] = useState(item?.masterCaption ?? "");
  const [status, setStatus] = useState(
    item?.status ?? defaultStatus ?? "draft"
  );
  const [pillarId, setPillarId] = useState(item?.pillarId ?? "");
  const [scheduledAt, setScheduledAt] = useState(
    item?.scheduledAt ?? (defaultDate ? `${defaultDate}T10:00` : "")
  );
  const [tagsText, setTagsText] = useState(item?.tags.join(", ") ?? "");
  const [targets, setTargets] = useState<ChannelTargetDTO[]>(
    item?.targets ?? []
  );
  const [activeChannelTab, setActiveChannelTab] = useState<string>("master");
  const [mediaAssetIds, setMediaAssetIds] = useState<string[]>(
    item?.mediaAssetIds ?? []
  );
  const [subtaskTitle, setSubtaskTitle] = useState("");
  const [saving, setSaving] = useState(false);

  const subtasks = item
    ? data.tasks.filter((t) => t.contentItemId === item.id)
    : [];

  function toggleChannel(channelId: string) {
    setTargets((prev) => {
      const exists = prev.find((t) => t.channelId === channelId);
      if (exists) {
        if (activeChannelTab === channelId) {
          setActiveChannelTab("master");
        }
        return prev.filter((t) => t.channelId !== channelId);
      }
      return [
        ...prev,
        {
          id: `tmp_${channelId}`,
          contentItemId: item?.id ?? "",
          channelId,
          captionOverride: null,
          hookOverride: null,
          hashtagsOverride: null,
          status: "pending",
          postedAt: null,
        },
      ];
    });
  }

  function updateTarget(channelId: string, patch: Partial<ChannelTargetDTO>) {
    setTargets((prev) =>
      prev.map((t) => (t.channelId === channelId ? { ...t, ...patch } : t))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      return;
    }
    setSaving(true);
    try {
      const firstMedia = mediaAssetIds[0]
        ? data.mediaAssets.find((m) => m.id === mediaAssetIds[0])
        : null;
      await onSave({
        id: item?.id,
        title: title.trim(),
        masterCaption,
        status,
        pillarId: pillarId || null,
        scheduledAt: scheduledAt || null,
        tags: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        coverUrl: firstMedia
          ? (firstMedia.previewUrl ?? `/api/media/${firstMedia.id}`)
          : (item?.coverUrl ?? null),
        mediaAssetIds,
        targets: targets.map((t) => ({
          channelId: t.channelId,
          captionOverride: t.captionOverride || null,
          hookOverride: t.hookOverride || null,
          hashtagsOverride: t.hashtagsOverride || null,
          status: t.status === "posted" ? "posted" : "pending",
        })),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const activeTarget =
    activeChannelTab === "master"
      ? null
      : targets.find((t) => t.channelId === activeChannelTab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
      <div className="tracky-modal-in w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-float)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-base font-bold text-[var(--text)]">
            {item ? "Edit Content Item" : "New Content Item"}
          </h2>
          <button
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)]"
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          className="tracky-scroll max-h-[82vh] space-y-4 overflow-y-auto p-5"
          onSubmit={handleSubmit}
        >
          <div>
            <label
              className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              htmlFor="ci-title"
            >
              Title
            </label>
            <input
              className="tracky-input"
              id="ci-title"
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q1 template library announcement"
              required
              value={title}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
                htmlFor="ci-status"
              >
                Status
              </label>
              <select
                className="tracky-input"
                id="ci-status"
                onChange={(e) => setStatus(e.target.value)}
                value={status}
              >
                {CONTENT_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
                htmlFor="ci-pillar"
              >
                Content Pillar
              </label>
              <select
                className="tracky-input"
                id="ci-pillar"
                onChange={(e) => setPillarId(e.target.value)}
                value={pillarId}
              >
                <option value="">None</option>
                {data.pillars.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
                htmlFor="ci-date"
              >
                Scheduled Date & Time
              </label>
              <input
                className="tracky-input"
                id="ci-date"
                onChange={(e) => setScheduledAt(e.target.value)}
                type="datetime-local"
                value={scheduledAt}
              />
            </div>
          </div>

          {/* Multi-Channel Targeting */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
              Target Channels
            </p>
            <div className="flex flex-wrap gap-2">
              {data.channels.map((ch) => {
                const selected = targets.some((t) => t.channelId === ch.id);
                const meta = getPlatformMeta(ch.platform);
                return (
                  <button
                    className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? "border-[var(--brand-solid)] bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                        : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                    }`}
                    key={ch.id}
                    onClick={() => toggleChannel(ch.id)}
                    type="button"
                  >
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold text-white"
                      style={{ backgroundColor: ch.color || meta.color }}
                    >
                      {meta.short}
                    </span>
                    {ch.handle}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Caption Tabs (Master + Per-Channel Overrides) */}
          <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    activeChannelTab === "master"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                      : "text-[var(--text-muted)]"
                  }`}
                  onClick={() => setActiveChannelTab("master")}
                  type="button"
                >
                  Master Caption
                </button>
                {targets.map((t) => {
                  const ch = data.channels.find((c) => c.id === t.channelId);
                  if (!ch) {
                    return null;
                  }
                  const meta = getPlatformMeta(ch.platform);
                  return (
                    <button
                      className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        activeChannelTab === ch.id
                          ? "bg-[var(--surface)] text-[var(--brand-solid)] shadow-sm"
                          : "text-[var(--text-muted)]"
                      }`}
                      key={ch.id}
                      onClick={() => setActiveChannelTab(ch.id)}
                      type="button"
                    >
                      {meta.label} Override
                    </button>
                  );
                })}
              </div>
              <button
                className="flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[var(--brand-solid)] hover:underline"
                onClick={() =>
                  onCopy(
                    activeTarget?.captionOverride || masterCaption || title
                  )
                }
                type="button"
              >
                <Copy className="h-3 w-3" />
                Copy Caption
              </button>
            </div>

            {activeChannelTab === "master" ? (
              <textarea
                className="tracky-input min-h-[110px]"
                onChange={(e) => setMasterCaption(e.target.value)}
                placeholder="Write your core caption here..."
                value={masterCaption}
              />
            ) : (
              activeTarget && (
                <div className="space-y-2.5">
                  <input
                    className="tracky-input"
                    onChange={(e) =>
                      updateTarget(activeTarget.channelId, {
                        hookOverride: e.target.value,
                      })
                    }
                    placeholder="Optional platform-specific hook..."
                    value={activeTarget.hookOverride ?? ""}
                  />
                  <textarea
                    className="tracky-input min-h-[90px]"
                    onChange={(e) =>
                      updateTarget(activeTarget.channelId, {
                        captionOverride: e.target.value,
                      })
                    }
                    placeholder="Leave blank to inherit Master Caption"
                    value={activeTarget.captionOverride ?? ""}
                  />
                  <input
                    className="tracky-input"
                    onChange={(e) =>
                      updateTarget(activeTarget.channelId, {
                        hashtagsOverride: e.target.value,
                      })
                    }
                    placeholder="#PlatformSpecificHashtags"
                    value={activeTarget.hashtagsOverride ?? ""}
                  />
                </div>
              )
            )}

            {/* Quick Hashtag Set Insert */}
            {data.hashtagSets.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <Hash className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <span className="text-[11px] text-[var(--text-muted)]">
                  Insert:
                </span>
                {data.hashtagSets.map((hs) => (
                  <button
                    className="cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium hover:border-[var(--brand-solid)]"
                    key={hs.id}
                    onClick={() => {
                      if (activeTarget) {
                        updateTarget(activeTarget.channelId, {
                          hashtagsOverride: hs.hashtags,
                        });
                      } else {
                        setMasterCaption(
                          (prev) => `${prev}${prev ? "\n\n" : ""}${hs.hashtags}`
                        );
                      }
                    }}
                    type="button"
                  >
                    {hs.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Tags */}
          <div>
            <label
              className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              htmlFor="ci-tags"
            >
              Tags (comma-separated)
            </label>
            <input
              className="tracky-input"
              id="ci-tags"
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="launch, carousel, campaign"
              value={tagsText}
            />
          </div>

          {/* Linked Media */}
          {data.mediaAssets.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                Media Assets
              </p>
              <div className="grid grid-cols-4 gap-2">
                {data.mediaAssets.slice(0, 8).map((m) => {
                  const selected = mediaAssetIds.includes(m.id);
                  const src = m.previewUrl ?? `/api/media/${m.id}`;
                  return (
                    <button
                      className={`h-14 cursor-pointer overflow-hidden rounded-lg border-2 transition ${
                        selected
                          ? "border-[var(--brand-solid)]"
                          : "border-transparent hover:border-[var(--border-strong)]"
                      }`}
                      key={m.id}
                      onClick={() =>
                        setMediaAssetIds((prev) =>
                          selected
                            ? prev.filter((x) => x !== m.id)
                            : [...prev, m.id]
                        )
                      }
                      type="button"
                    >
                      <img
                        alt={m.filename}
                        className="h-full w-full object-cover"
                        src={src}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Inline Checklist Tasks */}
          {item && (
            <div className="space-y-2 border-t border-[var(--border)] pt-2">
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Checklist Tasks (
                {subtasks.filter((t) => t.status === "done").length}/
                {subtasks.length})
              </p>
              <div className="space-y-1.5">
                {subtasks.map((task) => (
                  <button
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-[var(--surface-hover)]"
                    key={task.id}
                    onClick={() => onToggleTask(task)}
                    type="button"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        task.status === "done"
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-[var(--border-strong)]"
                      }`}
                    >
                      {task.status === "done" && <Check className="h-3 w-3" />}
                    </span>
                    <span
                      className={`text-xs ${
                        task.status === "done"
                          ? "text-[var(--text-muted)] line-through"
                          : "text-[var(--text)]"
                      }`}
                    >
                      {task.title}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  className="tracky-input"
                  onChange={(e) => setSubtaskTitle(e.target.value)}
                  onKeyDown={async (e) => {
                    if (e.key === "Enter" && subtaskTitle.trim()) {
                      e.preventDefault();
                      await onAddSubtask(item.id, subtaskTitle.trim());
                      setSubtaskTitle("");
                    }
                  }}
                  placeholder="Add checklist item..."
                  value={subtaskTitle}
                />
                <button
                  className="flex cursor-pointer items-center gap-1 rounded-xl border border-[var(--border)] px-3 text-xs font-semibold hover:bg-[var(--surface-hover)]"
                  onClick={async () => {
                    if (!subtaskTitle.trim()) {
                      return;
                    }
                    await onAddSubtask(item.id, subtaskTitle.trim());
                    setSubtaskTitle("");
                  }}
                  type="button"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <div>
              {item && (
                <button
                  className="flex cursor-pointer items-center gap-1 rounded-xl border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10"
                  onClick={async () => {
                    await onDelete(item.id);
                    onClose();
                  }}
                  type="button"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                className="cursor-pointer rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold"
                onClick={onClose}
                type="button"
              >
                Cancel
              </button>
              <button
                className="tracky-gradient-btn cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-60"
                disabled={saving}
                type="submit"
              >
                {saving ? "Saving..." : "Save Post"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
