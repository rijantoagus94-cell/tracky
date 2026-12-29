import { Check, Link2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { TaskDTO, WorkspaceSnapshot } from "@/lib/types";
import { formatShortDate, toLocalDateKey } from "@/lib/utils";

interface TasksViewProps {
  data: WorkspaceSnapshot;
  onCreateTask: (payload: {
    contentItemId?: string | null;
    dueDate?: string | null;
    priority: "low" | "medium" | "high";
    title: string;
  }) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onOpenContentById: (contentId: string) => void;
  onToggleTask: (task: TaskDTO) => Promise<void>;
}

const PRIORITY_STYLE: Record<string, { bg: string; color: string }> = {
  high: { color: "#DC2626", bg: "rgba(220,38,38,0.12)" },
  medium: { color: "#D97706", bg: "rgba(217,119,6,0.12)" },
  low: { color: "#059669", bg: "rgba(5,150,105,0.12)" },
};

export function TasksView({
  data,
  onCreateTask,
  onToggleTask,
  onDeleteTask,
  onOpenContentById,
}: TasksViewProps) {
  const [filter, setFilter] = useState<"all" | "open" | "done" | "linked">(
    "all"
  );
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [dueDate, setDueDate] = useState("");
  const [contentItemId, setContentItemId] = useState("");

  const today = toLocalDateKey(new Date());

  const filtered = data.tasks.filter((t) => {
    if (filter === "open") {
      return t.status === "open";
    }
    if (filter === "done") {
      return t.status === "done";
    }
    if (filter === "linked") {
      return Boolean(t.contentItemId);
    }
    return true;
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      return;
    }
    await onCreateTask({
      title: title.trim(),
      priority,
      dueDate: dueDate || null,
      contentItemId: contentItemId || null,
    });
    setTitle("");
    setDueDate("");
    setContentItemId("");
  }

  return (
    <div className="tracky-panel-in space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
          To-Do List
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Track standalone admin tasks alongside checklists linked directly to
          Content Items.
        </p>
      </div>

      {/* Quick Add Form */}
      <form
        className="tracky-card grid grid-cols-1 items-end gap-3 rounded-2xl p-4 md:grid-cols-12"
        onSubmit={handleSubmit}
      >
        <div className="md:col-span-5">
          <label
            className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
            htmlFor="task-title"
          >
            New Task
          </label>
          <input
            className="tracky-input"
            id="task-title"
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Export carousel cover slides"
            required
            type="text"
            value={title}
          />
        </div>
        <div className="md:col-span-2">
          <label
            className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
            htmlFor="task-priority"
          >
            Priority
          </label>
          <select
            className="tracky-input"
            id="task-priority"
            onChange={(e) =>
              setPriority(e.target.value as "low" | "medium" | "high")
            }
            value={priority}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label
            className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
            htmlFor="task-due"
          >
            Due Date
          </label>
          <input
            className="tracky-input"
            id="task-due"
            onChange={(e) => setDueDate(e.target.value)}
            type="date"
            value={dueDate}
          />
        </div>
        <div className="md:col-span-2">
          <label
            className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
            htmlFor="task-link"
          >
            Link Post
          </label>
          <select
            className="tracky-input"
            id="task-link"
            onChange={(e) => setContentItemId(e.target.value)}
            value={contentItemId}
          >
            <option value="">Standalone</option>
            {data.contentItems.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title.slice(0, 28)}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-1">
          <button
            className="tracky-gradient-btn flex w-full cursor-pointer items-center justify-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold"
            type="submit"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </form>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "all", label: `All (${data.tasks.length})` },
            {
              id: "open",
              label: `Open (${data.tasks.filter((t) => t.status === "open").length})`,
            },
            {
              id: "done",
              label: `Done (${data.tasks.filter((t) => t.status === "done").length})`,
            },
            {
              id: "linked",
              label: `Linked to Posts (${data.tasks.filter((t) => t.contentItemId).length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filter === tab.id
                ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                : "bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="tracky-card divide-y divide-[var(--border)] overflow-hidden rounded-2xl">
        {filtered.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm font-semibold text-[var(--text)]">
              {filter === "all" ? "No tasks yet" : "No tasks match this filter"}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {filter === "all"
                ? "Add a task above to track standalone work or link it to a post."
                : "Switch back to All to see every task in this workspace."}
            </p>
            {filter !== "all" && (
              <button
                className="mt-3 cursor-pointer rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)]"
                onClick={() => setFilter("all")}
                type="button"
              >
                Clear filter
              </button>
            )}
          </div>
        ) : (
          filtered.map((task) => {
            const pStyle =
              PRIORITY_STYLE[task.priority] ?? PRIORITY_STYLE.medium;
            const linkedPost = task.contentItemId
              ? data.contentItems.find((c) => c.id === task.contentItemId)
              : null;
            const isOverdue =
              task.status === "open" && task.dueDate && task.dueDate < today;
            return (
              <div
                className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-[var(--surface-hover)]"
                key={task.id}
              >
                <button
                  aria-label={`Mark ${task.title} as ${task.status === "done" ? "open" : "done"}`}
                  className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition ${
                    task.status === "done"
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-[var(--border-strong)] hover:border-[var(--brand-solid)]"
                  }`}
                  onClick={() => onToggleTask(task)}
                  type="button"
                >
                  {task.status === "done" && <Check className="h-3.5 w-3.5" />}
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-semibold ${
                      task.status === "done"
                        ? "text-[var(--text-muted)] line-through"
                        : "text-[var(--text)]"
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                      style={{ color: pStyle.color, background: pStyle.bg }}
                    >
                      {task.priority}
                    </span>
                    {task.dueDate && (
                      <span
                        className={`text-xs ${
                          isOverdue
                            ? "font-semibold text-red-500"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {isOverdue ? "Overdue · " : ""}
                        {formatShortDate(task.dueDate)}
                      </span>
                    )}
                    {linkedPost && (
                      <button
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--brand-solid)] hover:underline"
                        onClick={() => onOpenContentById(linkedPost.id)}
                        type="button"
                      >
                        <Link2 className="h-3 w-3" />
                        {linkedPost.title}
                      </button>
                    )}
                  </div>
                </div>

                <button
                  aria-label={`Delete task ${task.title}`}
                  className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500"
                  onClick={() => onDeleteTask(task.id)}
                  type="button"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
