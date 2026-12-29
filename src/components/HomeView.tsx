import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Lightbulb,
  Plus,
} from "lucide-react";
import type {
  ContentItemDTO,
  IdeaDTO,
  TaskDTO,
  WorkspaceSnapshot,
} from "@/lib/types";
import {
  formatDateTime,
  formatShortDate,
  getPlatformMeta,
  getStatusMeta,
  toLocalDateKey,
} from "@/lib/utils";

interface HomeViewProps {
  data: WorkspaceSnapshot;
  onNavigate: (tab: string) => void;
  onNewContent: () => void;
  onNewIdea: () => void;
  onOpenContent: (item: ContentItemDTO) => void;
  onOpenIdea: (idea: IdeaDTO) => void;
  onToggleTask: (task: TaskDTO) => Promise<void>;
}

export function HomeView({
  data,
  onNavigate,
  onNewIdea,
  onNewContent,
  onOpenContent,
  onOpenIdea,
  onToggleTask,
}: HomeViewProps) {
  const today = toLocalDateKey(new Date());
  const openTasks = data.tasks.filter((t) => t.status === "open");
  const overdueTasks = openTasks.filter((t) => t.dueDate && t.dueDate < today);
  const dueTodayTasks = openTasks.filter((t) => t.dueDate === today);
  const scheduled = data.contentItems.filter((c) => c.status === "scheduled");
  const upcoming = scheduled
    .filter((c) => c.scheduledAt)
    .sort((a, b) => (a.scheduledAt ?? "").localeCompare(b.scheduledAt ?? ""))
    .slice(0, 5);
  const recentIdeas = data.ideas.slice(0, 4);

  return (
    <div className="tracky-panel-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Good to see you, {data.user.name.split(" ")[0]}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-muted)]">
            Here is your content snapshot for{" "}
            <span className="font-semibold text-[var(--text-secondary)]">
              {data.activeWorkspace.name}
            </span>
            .
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-hover)]"
            onClick={onNewIdea}
            type="button"
          >
            <Lightbulb className="h-4 w-4 text-[var(--brand-solid)]" />
            New Idea
          </button>
          <button
            className="tracky-gradient-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold"
            onClick={onNewContent}
            type="button"
          >
            <Plus className="h-4 w-4" />
            New Post
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          {
            label: "Active Ideas",
            value: data.ideas.filter((i) => !i.convertedContentId).length,
            sub: `${data.ideas.filter((i) => i.convertedContentId).length} converted`,
            tab: "ideas",
            accent: "#1A56F0",
          },
          {
            label: "Scheduled Posts",
            value: scheduled.length,
            sub: `${data.contentItems.filter((c) => c.status === "ready").length} ready to schedule`,
            tab: "calendar",
            accent: "#08AEEA",
          },
          {
            label: "Open Tasks",
            value: openTasks.length,
            sub:
              overdueTasks.length > 0
                ? `${overdueTasks.length} overdue`
                : `${dueTodayTasks.length} due today`,
            tab: "tasks",
            accent: overdueTasks.length > 0 ? "#DC2626" : "#059669",
          },
          {
            label: "Posted",
            value: data.contentItems.filter((c) => c.status === "posted")
              .length,
            sub: `${data.channels.length} channels tracked`,
            tab: "content",
            accent: "#7C3AED",
          },
        ].map((card) => (
          <button
            className="tracky-card cursor-pointer rounded-2xl p-4 text-left hover:-translate-y-0.5"
            key={card.label}
            onClick={() => onNavigate(card.tab)}
            type="button"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {card.label}
              </span>
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: card.accent }}
              />
            </div>
            <p className="mt-2 text-3xl font-bold tracking-tight text-[var(--text)] tabular-nums">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{card.sub}</p>
          </button>
        ))}
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Upcoming Scheduled */}
        <section className="tracky-card rounded-2xl p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text)]">
              <CalendarDays className="h-4 w-4 text-[var(--brand-solid)]" />
              Upcoming Scheduled Posts
            </h2>
            <button
              className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--brand-solid)] hover:underline"
              onClick={() => onNavigate("calendar")}
              type="button"
            >
              View Calendar <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {upcoming.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">
              No scheduled posts yet. Convert an idea or create a new post to
              fill your calendar.
            </p>
          ) : (
            <div className="space-y-2.5">
              {upcoming.map((item) => {
                const status = getStatusMeta(item.status);
                const pillar = data.pillars.find((p) => p.id === item.pillarId);
                return (
                  <button
                    className="flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 text-left transition hover:bg-[var(--surface-hover)]"
                    key={item.id}
                    onClick={() => onOpenContent(item)}
                    type="button"
                  >
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-1.5">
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
                      </div>
                      <p className="truncate text-sm font-semibold text-[var(--text)]">
                        {item.title}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5">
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
                              title={ch.handle}
                            >
                              {meta.short}
                            </span>
                          );
                        })}
                        <span className="ml-1 text-xs text-[var(--text-muted)]">
                          {formatDateTime(item.scheduledAt)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Weekly Goals & Tasks */}
        <div className="space-y-5 xl:col-span-5">
          {/* Weekly Channel Goals */}
          <section className="tracky-card rounded-2xl p-5">
            <h2 className="mb-3.5 text-base font-bold text-[var(--text)]">
              Weekly Channel Targets
            </h2>
            <div className="space-y-3">
              {data.channels.map((ch) => {
                const count = data.contentItems.filter(
                  (item) =>
                    (item.status === "scheduled" || item.status === "posted") &&
                    item.targets.some((t) => t.channelId === ch.id)
                ).length;
                const pct = Math.min(
                  100,
                  Math.round((count / Math.max(1, ch.weeklyGoal)) * 100)
                );
                const meta = getPlatformMeta(ch.platform);
                return (
                  <div key={ch.id}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-semibold text-[var(--text)]">
                        <span
                          className="flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold text-white"
                          style={{ backgroundColor: ch.color || meta.color }}
                        >
                          {meta.short}
                        </span>
                        {ch.handle}
                      </span>
                      <span className="text-[var(--text-muted)] tabular-nums">
                        {count} / {ch.weeklyGoal} posts
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-hover)]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          background:
                            "linear-gradient(90deg, #1A56F0 0%, #08AEEA 100%)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Priority Tasks */}
          <section className="tracky-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text)]">
                {overdueTasks.length > 0 ? (
                  <AlertCircle className="h-4 w-4 text-red-500" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                )}
                Focus Tasks
              </h2>
              <button
                className="cursor-pointer text-xs font-semibold text-[var(--brand-solid)] hover:underline"
                onClick={() => onNavigate("tasks")}
                type="button"
              >
                View All
              </button>
            </div>
            <div className="space-y-2">
              {openTasks.slice(0, 4).map((task) => {
                const isOverdue = task.dueDate && task.dueDate < today;
                return (
                  <button
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2.5 text-left transition hover:bg-[var(--surface-hover)]"
                    key={task.id}
                    onClick={() => onToggleTask(task)}
                    type="button"
                  >
                    <span className="mt-0.5 h-4 w-4 shrink-0 rounded-md border border-[var(--border-strong)]" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[var(--text)]">
                        {task.title}
                      </p>
                      <p
                        className={`text-xs ${
                          isOverdue
                            ? "font-semibold text-red-500"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {task.dueDate
                          ? `${isOverdue ? "Overdue · " : ""}${formatShortDate(task.dueDate)}`
                          : "No due date"}
                      </p>
                    </div>
                  </button>
                );
              })}
              {openTasks.length === 0 && (
                <p className="py-4 text-center text-sm text-[var(--text-muted)]">
                  All caught up! Great work.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Recent Ideas */}
      <section className="tracky-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--text)]">
            Recent Ideas
          </h2>
          <button
            className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--brand-solid)] hover:underline"
            onClick={() => onNavigate("ideas")}
            type="button"
          >
            Open Ideas Board <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {recentIdeas.map((idea) => {
            const pillar = data.pillars.find((p) => p.id === idea.pillarId);
            return (
              <button
                className="flex cursor-pointer flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-left transition hover:bg-[var(--surface-hover)]"
                key={idea.id}
                onClick={() => onOpenIdea(idea)}
                type="button"
              >
                {idea.coverUrl && (
                  <img
                    alt={idea.title}
                    className="tracky-img h-24 w-full object-cover"
                    src={idea.coverUrl}
                  />
                )}
                <div className="p-3">
                  <p className="line-clamp-2 text-sm font-semibold text-[var(--text)]">
                    {idea.title}
                  </p>
                  {pillar && (
                    <span
                      className="mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        color: pillar.color,
                        backgroundColor: `${pillar.color}1A`,
                      }}
                    >
                      {pillar.name}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
