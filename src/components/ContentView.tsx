import { CheckCircle2, Columns3, Copy, List, Plus } from "lucide-react";
import { useState } from "react";
import type { ContentItemDTO, WorkspaceSnapshot } from "@/lib/types";
import {
  CONTENT_STATUSES,
  formatDateTime,
  getPlatformMeta,
  getStatusMeta,
} from "@/lib/utils";

interface ContentViewProps {
  channelFilter: string;
  data: WorkspaceSnapshot;
  onChangeStatus: (item: ContentItemDTO, status: string) => Promise<void>;
  onCopyCaption: (text: string) => void;
  onNewContent: (status?: string) => void;
  onOpenContent: (item: ContentItemDTO) => void;
  onSetChannelFilter: (channelId: string) => void;
}

export function ContentView({
  data,
  channelFilter,
  onSetChannelFilter,
  onNewContent,
  onOpenContent,
  onChangeStatus,
  onCopyCaption,
}: ContentViewProps) {
  const [viewMode, setViewMode] = useState<"queue" | "board">("board");
  const [pillarFilter, setPillarFilter] = useState("all");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overStatus, setOverStatus] = useState<string | null>(null);

  const filtered = data.contentItems.filter((item) => {
    if (
      channelFilter !== "all" &&
      !item.targets.some((t) => t.channelId === channelFilter)
    ) {
      return false;
    }
    if (pillarFilter !== "all" && item.pillarId !== pillarFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="tracky-panel-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Content Pipeline
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Manage drafts, multi-channel copy overrides, and manual posting
            status.
          </p>
        </div>
        <button
          className="tracky-gradient-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
          onClick={() => onNewContent("draft")}
          type="button"
        >
          <Plus className="h-4 w-4" />
          New Post
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by Channel"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] outline-none"
            onChange={(e) => onSetChannelFilter(e.target.value)}
            value={channelFilter}
          >
            <option value="all">All Channels</option>
            {data.channels.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.name} ({ch.handle})
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by Pillar"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] outline-none"
            onChange={(e) => setPillarFilter(e.target.value)}
            value={pillarFilter}
          >
            <option value="all">All Pillars</option>
            {data.pillars.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
          <button
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold ${
              viewMode === "board"
                ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                : "text-[var(--text-muted)]"
            }`}
            onClick={() => setViewMode("board")}
            type="button"
          >
            <Columns3 className="h-3.5 w-3.5" />
            Board
          </button>
          <button
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold ${
              viewMode === "queue"
                ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                : "text-[var(--text-muted)]"
            }`}
            onClick={() => setViewMode("queue")}
            type="button"
          >
            <List className="h-3.5 w-3.5" />
            Queue
          </button>
        </div>
      </div>

      {viewMode === "board" ? (
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
          {CONTENT_STATUSES.map((col) => {
            const items = filtered.filter((c) => c.status === col.id);
            const isOver = overStatus === col.id;
            return (
              <div
                className={`rounded-2xl border p-3 transition-colors ${
                  isOver
                    ? "border-[var(--brand-solid)] bg-[var(--brand-soft)]"
                    : "border-[var(--border)] bg-[var(--surface-subtle)]"
                }`}
                key={col.id}
                onDragLeave={() => setOverStatus(null)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverStatus(col.id);
                }}
                onDrop={async (e) => {
                  e.preventDefault();
                  setOverStatus(null);
                  const id = e.dataTransfer.getData("text/plain") || draggingId;
                  const found = data.contentItems.find((x) => x.id === id);
                  if (found && found.status !== col.id) {
                    await onChangeStatus(found, col.id);
                  }
                  setDraggingId(null);
                }}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: col.color }}
                    />
                    <h3 className="text-sm font-bold text-[var(--text)]">
                      {col.label}
                    </h3>
                    <span className="rounded-full bg-[var(--surface-hover)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                      {items.length}
                    </span>
                  </div>
                  <button
                    aria-label={`New ${col.label} post`}
                    className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--surface-hover)]"
                    onClick={() => onNewContent(col.id)}
                    type="button"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {items.map((item) => {
                    const pillar = data.pillars.find(
                      (p) => p.id === item.pillarId
                    );
                    const subtasks = data.tasks.filter(
                      (t) => t.contentItemId === item.id
                    );
                    const doneCount = subtasks.filter(
                      (t) => t.status === "done"
                    ).length;
                    return (
                      <div
                        className="tracky-card cursor-grab rounded-xl p-3.5 active:cursor-grabbing"
                        draggable
                        key={item.id}
                        onDragEnd={() => setDraggingId(null)}
                        onDragStart={(e) => {
                          setDraggingId(item.id);
                          e.dataTransfer.setData("text/plain", item.id);
                        }}
                      >
                        <button
                          className="w-full cursor-pointer text-left"
                          onClick={() => onOpenContent(item)}
                          type="button"
                        >
                          <div className="mb-2 flex flex-wrap gap-1">
                            {item.targets.map((t) => {
                              const ch = data.channels.find(
                                (c) => c.id === t.channelId
                              );
                              if (!ch) {
                                return null;
                              }
                              const meta = getPlatformMeta(ch.platform);
                              return (
                                <span
                                  className="rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                                  key={t.id}
                                  style={{
                                    backgroundColor: ch.color || meta.color,
                                  }}
                                >
                                  {meta.short}
                                </span>
                              );
                            })}
                            {pillar && (
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                                style={{
                                  color: pillar.color,
                                  backgroundColor: `${pillar.color}1A`,
                                }}
                              >
                                {pillar.name}
                              </span>
                            )}
                          </div>
                          <p className="text-sm leading-snug font-bold text-[var(--text)]">
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs text-[var(--text-muted)]">
                            {formatDateTime(item.scheduledAt)}
                          </p>
                          {subtasks.length > 0 && (
                            <p className="mt-2 text-[11px] font-medium text-[var(--text-secondary)]">
                              Checklist: {doneCount}/{subtasks.length}
                            </p>
                          )}
                        </button>
                        <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border)]/60 pt-2">
                          <button
                            className="flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
                            onClick={() => onCopyCaption(item.masterCaption)}
                            type="button"
                          >
                            <Copy className="h-3 w-3" />
                            Copy
                          </button>
                          {item.status !== "posted" && (
                            <button
                              className="flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-emerald-600 hover:underline"
                              onClick={() => onChangeStatus(item, "posted")}
                              type="button"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Mark Posted
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="tracky-card overflow-hidden rounded-2xl">
          <div className="divide-y divide-[var(--border)]">
            {filtered.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-semibold text-[var(--text)]">
                  No posts match these filters
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Clear your channel or pillar filter to view the full queue.
                </p>
                {(channelFilter !== "all" || pillarFilter !== "all") && (
                  <button
                    className="mt-3 cursor-pointer rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    onClick={() => {
                      onSetChannelFilter("all");
                      setPillarFilter("all");
                    }}
                    type="button"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              filtered.map((item) => {
                const status = getStatusMeta(item.status);
                const pillar = data.pillars.find((p) => p.id === item.pillarId);
                return (
                  <div
                    className="flex flex-wrap items-center justify-between gap-4 p-4 transition hover:bg-[var(--surface-hover)]"
                    key={item.id}
                  >
                    <button
                      className="min-w-0 flex-1 cursor-pointer text-left"
                      onClick={() => onOpenContent(item)}
                      type="button"
                    >
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span
                          className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                          style={{ color: status.color, background: status.bg }}
                        >
                          {status.label}
                        </span>
                        {pillar && (
                          <span
                            className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                            style={{
                              color: pillar.color,
                              backgroundColor: `${pillar.color}1A`,
                            }}
                          >
                            {pillar.name}
                          </span>
                        )}
                        <span className="text-xs text-[var(--text-muted)]">
                          {formatDateTime(item.scheduledAt)}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[var(--text)]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-muted)]">
                        {item.masterCaption}
                      </p>
                    </button>
                    <div className="flex items-center gap-2">
                      {item.targets.map((t) => {
                        const ch = data.channels.find(
                          (c) => c.id === t.channelId
                        );
                        if (!ch) {
                          return null;
                        }
                        const meta = getPlatformMeta(ch.platform);
                        return (
                          <span
                            className="rounded-md px-2 py-1 text-[10px] font-bold text-white"
                            key={t.id}
                            style={{ backgroundColor: ch.color || meta.color }}
                          >
                            {meta.short}
                          </span>
                        );
                      })}
                      <button
                        className="flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface)]"
                        onClick={() => onCopyCaption(item.masterCaption)}
                        type="button"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
