import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import type { ContentItemDTO, WorkspaceSnapshot } from "@/lib/types";
import { getPlatformMeta, getStatusMeta, toLocalDateKey } from "@/lib/utils";

interface CalendarViewProps {
  channelFilter: string;
  data: WorkspaceSnapshot;
  onNewContentOnDate: (dateKey: string) => void;
  onOpenContent: (item: ContentItemDTO) => void;
  onReschedule: (item: ContentItemDTO, newDateTime: string) => Promise<void>;
  onSetChannelFilter: (channelId: string) => void;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarView({
  data,
  channelFilter,
  onSetChannelFilter,
  onOpenContent,
  onNewContentOnDate,
  onReschedule,
}: CalendarViewProps) {
  const [cursor, setCursor] = useState(() => new Date());
  const [viewMode, setViewMode] = useState<"month" | "week">("month");
  const [pillarFilter, setPillarFilter] = useState("all");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overKey, setOverKey] = useState<string | null>(null);

  const todayKey = toLocalDateKey(new Date());

  const filtered = data.contentItems.filter((item) => {
    if (!item.scheduledAt) {
      return false;
    }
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

  function buildDays(): { date: Date; inMonth: boolean; key: string }[] {
    if (viewMode === "week") {
      const start = new Date(cursor);
      const day = (start.getDay() + 6) % 7;
      start.setDate(start.getDate() - day);
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return { date: d, inMonth: true, key: toLocalDateKey(d) };
      });
    }

    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const startOffset = (first.getDay() + 6) % 7;
    const gridStart = new Date(first);
    gridStart.setDate(first.getDate() - startOffset);

    return Array.from({ length: 35 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return {
        date: d,
        inMonth: d.getMonth() === cursor.getMonth(),
        key: toLocalDateKey(d),
      };
    });
  }

  function shift(dir: -1 | 1) {
    const next = new Date(cursor);
    if (viewMode === "week") {
      next.setDate(next.getDate() + dir * 7);
    } else {
      next.setMonth(next.getMonth() + dir);
    }
    setCursor(next);
  }

  const days = buildDays();
  const label = cursor.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="tracky-panel-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Content Calendar
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Drag posts onto any date to reschedule. Click a day to add a new
            post.
          </p>
        </div>
        <button
          className="tracky-gradient-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
          onClick={() => onNewContentOnDate(todayKey)}
          type="button"
        >
          <Plus className="h-4 w-4" />
          Schedule Post
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            aria-label="Previous period"
            className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 hover:bg-[var(--surface-hover)]"
            onClick={() => shift(-1)}
            type="button"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h2 className="min-w-[160px] text-center text-base font-bold text-[var(--text)]">
            {label}
          </h2>
          <button
            aria-label="Next period"
            className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 hover:bg-[var(--surface-hover)]"
            onClick={() => shift(1)}
            type="button"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            className="cursor-pointer rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-hover)]"
            onClick={() => setCursor(new Date())}
            type="button"
          >
            Today
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter Calendar by Channel"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold outline-none"
            onChange={(e) => onSetChannelFilter(e.target.value)}
            value={channelFilter}
          >
            <option value="all">All Channels</option>
            {data.channels.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.handle}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter Calendar by Pillar"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold outline-none"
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
          <div className="flex rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
            <button
              className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold ${
                viewMode === "month"
                  ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                  : "text-[var(--text-muted)]"
              }`}
              onClick={() => setViewMode("month")}
              type="button"
            >
              Month
            </button>
            <button
              className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold ${
                viewMode === "week"
                  ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                  : "text-[var(--text-muted)]"
              }`}
              onClick={() => setViewMode("week")}
              type="button"
            >
              Week
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="tracky-card overflow-hidden rounded-2xl">
        <div className="grid grid-cols-7 border-b border-[var(--border)] bg-[var(--surface-subtle)]">
          {WEEKDAYS.map((day) => (
            <div
              className="px-3 py-2 text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase"
              key={day}
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 divide-x divide-y divide-[var(--border)]">
          {days.map((cell) => {
            const cellItems = filtered.filter((item) =>
              item.scheduledAt?.startsWith(cell.key)
            );
            const isToday = cell.key === todayKey;
            const isOver = overKey === cell.key;
            return (
              <div
                className={`p-2 transition-colors ${
                  viewMode === "week" ? "min-h-[260px]" : "min-h-[120px]"
                } ${
                  isOver
                    ? "bg-[var(--brand-soft)]"
                    : cell.inMonth
                      ? "bg-[var(--surface)]"
                      : "bg-[var(--surface-subtle)]/60"
                }`}
                key={cell.key}
                onDragLeave={() => setOverKey(null)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverKey(cell.key);
                }}
                onDrop={async (e) => {
                  e.preventDefault();
                  setOverKey(null);
                  const id = e.dataTransfer.getData("text/plain") || draggedId;
                  const item = data.contentItems.find((x) => x.id === id);
                  if (item) {
                    const timePart = item.scheduledAt?.slice(11, 16) || "10:00";
                    await onReschedule(item, `${cell.key}T${timePart}`);
                  }
                  setDraggedId(null);
                }}
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                      isToday
                        ? "text-white"
                        : cell.inMonth
                          ? "text-[var(--text)]"
                          : "text-[var(--text-muted)]"
                    }`}
                    style={
                      isToday
                        ? {
                            background:
                              "linear-gradient(135deg, #1A56F0 0%, #08AEEA 100%)",
                          }
                        : undefined
                    }
                  >
                    {cell.date.getDate()}
                  </span>
                  <button
                    aria-label={`Schedule post on ${cell.key}`}
                    className="cursor-pointer rounded p-0.5 text-[var(--text-muted)] opacity-60 hover:bg-[var(--surface-hover)] hover:opacity-100"
                    onClick={() => onNewContentOnDate(cell.key)}
                    type="button"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {cellItems.map((item) => {
                    const status = getStatusMeta(item.status);
                    const time = item.scheduledAt?.slice(11, 16) ?? "";
                    const firstTarget = item.targets[0];
                    const firstCh = firstTarget
                      ? data.channels.find(
                          (c) => c.id === firstTarget.channelId
                        )
                      : null;
                    const meta = firstCh
                      ? getPlatformMeta(firstCh.platform)
                      : null;
                    return (
                      <button
                        className="w-full cursor-grab rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1.5 text-left transition hover:border-[var(--brand-solid)] active:cursor-grabbing"
                        draggable
                        key={item.id}
                        onClick={() => onOpenContent(item)}
                        onDragEnd={() => setDraggedId(null)}
                        onDragStart={(e) => {
                          setDraggedId(item.id);
                          e.dataTransfer.setData("text/plain", item.id);
                        }}
                        type="button"
                      >
                        <div className="mb-0.5 flex items-center gap-1">
                          {meta && (
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{
                                backgroundColor: firstCh?.color || meta.color,
                              }}
                            />
                          )}
                          <span
                            className="truncate text-[10px] font-bold"
                            style={{ color: status.color }}
                          >
                            {time || status.label}
                          </span>
                        </div>
                        <p className="line-clamp-2 text-[11px] leading-tight font-semibold text-[var(--text)]">
                          {item.title}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
