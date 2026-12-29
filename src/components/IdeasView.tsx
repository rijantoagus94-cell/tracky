import {
  ArrowUpRight,
  CheckCircle2,
  Columns3,
  LayoutGrid,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import type { IdeaDTO, IdeaGroupDTO, WorkspaceSnapshot } from "@/lib/types";

interface IdeasViewProps {
  data: WorkspaceSnapshot;
  onConvertIdea: (idea: IdeaDTO) => Promise<void>;
  onCreateGroup: (name: string) => Promise<void>;
  onDeleteGroup: (group: IdeaGroupDTO) => Promise<void>;
  onMoveIdea: (ideaId: string, targetGroupId: string) => Promise<void>;
  onNewIdea: (groupId?: string) => void;
  onOpenContentById: (contentId: string) => void;
  onOpenIdea: (idea: IdeaDTO) => void;
}

export function IdeasView({
  data,
  onNewIdea,
  onOpenIdea,
  onMoveIdea,
  onConvertIdea,
  onCreateGroup,
  onDeleteGroup,
  onOpenContentById,
}: IdeasViewProps) {
  const [viewMode, setViewMode] = useState<"board" | "gallery">("board");
  const [pillarFilter, setPillarFilter] = useState<string>("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [draggingIdeaId, setDraggingIdeaId] = useState<string | null>(null);
  const [dragOverGroupId, setDragOverGroupId] = useState<string | null>(null);
  const [addingGroup, setAddingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");

  const allTags = Array.from(
    new Set(data.ideas.flatMap((idea) => idea.tags))
  ).sort();

  const filteredIdeas = data.ideas.filter((idea) => {
    if (pillarFilter !== "all" && idea.pillarId !== pillarFilter) {
      return false;
    }
    if (tagFilter !== "all" && !idea.tags.includes(tagFilter)) {
      return false;
    }
    return true;
  });

  async function handleAddGroup(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) {
      return;
    }
    await onCreateGroup(trimmed);
    setNewGroupName("");
    setAddingGroup(false);
  }

  return (
    <div className="tracky-panel-in space-y-5">
      {/* Header matching Buffer's Create screen */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Ideas
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Brainstorm in custom groups, drag cards across stages, and convert
            winners into posts.
          </p>
        </div>
        <button
          className="tracky-gradient-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
          onClick={() => onNewIdea(data.ideaGroups[0]?.id)}
          type="button"
        >
          <Plus className="h-4 w-4" />
          New Idea
        </button>
      </div>

      {/* Filter & View Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-1">
        <div className="flex flex-wrap items-center gap-2 pb-2">
          <select
            aria-label="Filter by Content Pillar"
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

          <div className="relative flex items-center">
            <Tag className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <select
              aria-label="Filter by Tag"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1.5 pr-3 pl-7 text-xs font-semibold text-[var(--text)] outline-none"
              onChange={(e) => setTagFilter(e.target.value)}
              value={tagFilter}
            >
              <option value="all">Tags</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  #{tag}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-2 flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
          <button
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
              viewMode === "board"
                ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                : "text-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
            onClick={() => setViewMode("board")}
            type="button"
          >
            <Columns3 className="h-3.5 w-3.5" />
            Board
          </button>
          <button
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
              viewMode === "gallery"
                ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                : "text-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
            onClick={() => setViewMode("gallery")}
            type="button"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Gallery
          </button>
        </div>
      </div>

      {/* Board View */}
      {viewMode === "board" ? (
        <div className="tracky-scroll flex items-start gap-4 overflow-x-auto pb-4">
          {data.ideaGroups.map((group) => {
            const items = filteredIdeas.filter((i) => i.groupId === group.id);
            const isOver = dragOverGroupId === group.id;
            return (
              <div
                className={`w-[290px] shrink-0 rounded-2xl border p-3 transition-colors ${
                  isOver
                    ? "border-[var(--brand-solid)] bg-[var(--brand-soft)]"
                    : "border-[var(--border)] bg-[var(--surface-subtle)]"
                }`}
                key={group.id}
                onDragLeave={() => setDragOverGroupId(null)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverGroupId(group.id);
                }}
                onDrop={async (e) => {
                  e.preventDefault();
                  setDragOverGroupId(null);
                  const id =
                    e.dataTransfer.getData("text/plain") || draggingIdeaId;
                  if (id) {
                    await onMoveIdea(id, group.id);
                  }
                  setDraggingIdeaId(null);
                }}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-[var(--text)]">
                      {group.name}
                    </h3>
                    <span className="rounded-full bg-[var(--surface-hover)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                      {items.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      aria-label={`Add idea to ${group.name}`}
                      className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                      onClick={() => onNewIdea(group.id)}
                      type="button"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    {data.ideaGroups.length > 1 && (
                      <button
                        aria-label={`Delete group ${group.name}`}
                        className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500"
                        onClick={() => onDeleteGroup(group)}
                        type="button"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {items.map((idea) => {
                    const pillar = data.pillars.find(
                      (p) => p.id === idea.pillarId
                    );
                    return (
                      <div
                        className={`tracky-card cursor-grab overflow-hidden rounded-xl active:cursor-grabbing ${
                          draggingIdeaId === idea.id ? "opacity-50" : ""
                        }`}
                        draggable
                        key={idea.id}
                        onDragEnd={() => setDraggingIdeaId(null)}
                        onDragStart={(e) => {
                          setDraggingIdeaId(idea.id);
                          e.dataTransfer.setData("text/plain", idea.id);
                        }}
                      >
                        <button
                          className="w-full cursor-pointer text-left"
                          onClick={() => onOpenIdea(idea)}
                          type="button"
                        >
                          {idea.coverUrl && (
                            <img
                              alt={idea.title}
                              className="tracky-img h-32 w-full object-cover"
                              src={idea.coverUrl}
                            />
                          )}
                          <div className="p-3.5">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm leading-snug font-bold text-[var(--text)]">
                                {idea.title}
                              </p>
                            </div>
                            {idea.body && (
                              <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--text-muted)]">
                                {idea.body}
                              </p>
                            )}
                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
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
                              {idea.tags.slice(0, 2).map((tag) => (
                                <span
                                  className="rounded bg-[var(--surface-hover)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                                  key={tag}
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </button>
                        <div className="mt-1 flex items-center justify-between border-t border-[var(--border)]/60 px-3.5 pt-0 pt-2 pb-3">
                          {idea.convertedContentId ? (
                            <button
                              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-emerald-600 hover:underline"
                              onClick={() =>
                                onOpenContentById(idea.convertedContentId ?? "")
                              }
                              type="button"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Converted
                              <ArrowUpRight className="h-3 w-3" />
                            </button>
                          ) : (
                            <button
                              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[var(--brand-solid)] hover:underline"
                              onClick={() => onConvertIdea(idea)}
                              type="button"
                            >
                              Convert to Content
                              <ArrowUpRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  <button
                    className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[var(--border-strong)] py-2.5 text-xs font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface)] hover:text-[var(--text)]"
                    onClick={() => onNewIdea(group.id)}
                    type="button"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New Idea
                  </button>
                </div>
              </div>
            );
          })}

          {/* + New Group column */}
          <div className="w-[260px] shrink-0">
            {addingGroup ? (
              <form
                className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm"
                onSubmit={handleAddGroup}
              >
                <input
                  // biome-ignore lint/a11y/noAutofocus: Focused inline group creation
                  autoFocus
                  className="tracky-input"
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="Group name (e.g. Needs Review)"
                  type="text"
                  value={newGroupName}
                />
                <div className="flex gap-2">
                  <button
                    className="tracky-gradient-btn flex-1 cursor-pointer rounded-lg py-1.5 text-xs font-semibold"
                    type="submit"
                  >
                    Add Group
                  </button>
                  <button
                    className="cursor-pointer rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)]"
                    onClick={() => {
                      setAddingGroup(false);
                      setNewGroupName("");
                    }}
                    type="button"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[var(--border-strong)] py-3 text-sm font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
                onClick={() => setAddingGroup(true)}
                type="button"
              >
                <Plus className="h-4 w-4" />
                New Group
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Gallery View */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredIdeas.map((idea) => {
            const pillar = data.pillars.find((p) => p.id === idea.pillarId);
            const group = data.ideaGroups.find((g) => g.id === idea.groupId);
            return (
              <div
                className="tracky-card flex flex-col overflow-hidden rounded-2xl"
                key={idea.id}
              >
                <button
                  className="w-full flex-1 cursor-pointer text-left"
                  onClick={() => onOpenIdea(idea)}
                  type="button"
                >
                  {idea.coverUrl ? (
                    <img
                      alt={idea.title}
                      className="tracky-img h-40 w-full object-cover"
                      src={idea.coverUrl}
                    />
                  ) : (
                    <div
                      className="flex h-24 w-full items-end p-4"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(26,86,240,0.08) 0%, rgba(8,174,234,0.12) 100%)",
                      }}
                    >
                      <span className="text-[11px] font-semibold text-[var(--brand-solid)]">
                        {group?.name ?? "Idea"}
                      </span>
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="text-sm leading-snug font-bold text-[var(--text)]">
                      {idea.title}
                    </h3>
                    {idea.body && (
                      <p className="mt-1.5 line-clamp-3 text-xs text-[var(--text-muted)]">
                        {idea.body}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-1.5">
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
                      {group && (
                        <span className="rounded-full bg-[var(--surface-hover)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                          {group.name}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
                <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-2.5">
                  {idea.convertedContentId ? (
                    <button
                      className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-emerald-600"
                      onClick={() =>
                        onOpenContentById(idea.convertedContentId ?? "")
                      }
                      type="button"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Converted
                    </button>
                  ) : (
                    <button
                      className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--brand-solid)] hover:underline"
                      onClick={() => onConvertIdea(idea)}
                      type="button"
                    >
                      Convert to Content{" "}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
