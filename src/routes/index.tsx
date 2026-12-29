import { createFileRoute } from "@tanstack/react-router";
import {
  CalendarDays,
  CheckSquare,
  FolderKanban,
  Home,
  Image,
  LayoutTemplate,
  Lightbulb,
  Loader2,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AuthScreen } from "@/components/AuthScreen";
import { CalendarView } from "@/components/CalendarView";
import { ContentView } from "@/components/ContentView";
import { ContentModal, IdeaModal } from "@/components/Drawers";
import { HomeView } from "@/components/HomeView";
import { IdeasView } from "@/components/IdeasView";
import { MediaView } from "@/components/MediaView";
import { SettingsView } from "@/components/SettingsView";
import { TasksView } from "@/components/TasksView";
import { TemplatesView } from "@/components/TemplatesView";
import { authClient } from "@/lib/auth-client";
import type {
  ContentItemDTO,
  IdeaDTO,
  IdeaGroupDTO,
  TaskDTO,
  TemplateDTO,
  WorkspaceSnapshot,
} from "@/lib/types";
import { getPlatformMeta } from "@/lib/utils";

export const Route = createFileRoute("/")({
  component: TrackyApp,
});

type NavTab =
  | "home"
  | "ideas"
  | "content"
  | "calendar"
  | "tasks"
  | "templates"
  | "media"
  | "settings";

function TrackyApp() {
  const [data, setData] = useState<WorkspaceSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>("ideas");
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(
    null
  );
  const [channelFilter, setChannelFilter] = useState<string>("all");
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Modals
  const [ideaModal, setIdeaModal] = useState<{
    defaultGroupId?: string;
    idea: IdeaDTO | null;
    open: boolean;
  }>({ open: false, idea: null });

  const [contentModal, setContentModal] = useState<{
    defaultDate?: string | null;
    defaultStatus?: string;
    item: ContentItemDTO | null;
    open: boolean;
  }>({ open: false, item: null });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  }, []);

  const loadSnapshot = useCallback(async (wsId?: string | null) => {
    const query = wsId ? `?workspaceId=${encodeURIComponent(wsId)}` : "";
    const res = await fetch(`/api/workspace${query}`);
    if (res.status === 401) {
      setData(null);
      setLoading(false);
      return;
    }
    if (res.ok) {
      const json = (await res.json()) as WorkspaceSnapshot;
      setData(json);
      setActiveWorkspaceId(json.activeWorkspace.id);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadSnapshot();
    const savedTheme = localStorage.getItem("tracky-theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
    }
  }, [loadSnapshot]);

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("tracky-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("tracky-theme", "light");
    }
  }

  async function refresh() {
    await loadSnapshot(activeWorkspaceId);
  }

  function handleCopy(text: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast("Copied to clipboard"))
      .catch(() =>
        showToast("Unable to copy. Select the text and copy it manually.")
      );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-shell)]">
        <div className="flex items-center gap-3 text-sm font-semibold text-[var(--text-secondary)]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--brand-solid)]" />
          Loading Tracky...
        </div>
      </div>
    );
  }

  if (!data) {
    return <AuthScreen onSuccess={() => loadSnapshot()} />;
  }

  const wid = data.activeWorkspace.id;

  const navItems: Array<{
    badge?: number;
    icon: typeof Home;
    id: NavTab;
    label: string;
  }> = [
    { id: "home", label: "Home", icon: Home },
    {
      id: "ideas",
      label: "Ideas",
      icon: Lightbulb,
      badge: data.ideas.filter((i) => !i.convertedContentId).length,
    },
    {
      id: "content",
      label: "Content",
      icon: FolderKanban,
      badge: data.contentItems.filter((c) => c.status !== "posted").length,
    },
    { id: "calendar", label: "Calendar", icon: CalendarDays },
    {
      id: "tasks",
      label: "To-Do",
      icon: CheckSquare,
      badge: data.tasks.filter((t) => t.status === "open").length,
    },
    { id: "templates", label: "Templates", icon: LayoutTemplate },
    { id: "media", label: "Media Library", icon: Image },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  // --- Mutations ---

  async function saveIdea(payload: {
    body: string;
    coverMediaId: string | null;
    coverUrl: string | null;
    groupId: string;
    id?: string;
    pillarId: string | null;
    tags: string[];
    title: string;
  }) {
    const method = payload.id ? "PATCH" : "POST";
    await fetch("/api/ideas", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, workspaceId: wid }),
    });
    await refresh();
    showToast(payload.id ? "Idea updated" : "Idea created");
  }

  async function deleteIdea(id: string) {
    await fetch(`/api/ideas?id=${id}&workspaceId=${wid}`, { method: "DELETE" });
    await refresh();
    showToast("Idea deleted");
  }

  async function moveIdea(ideaId: string, groupId: string) {
    await fetch("/api/ideas", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: ideaId, workspaceId: wid, groupId }),
    });
    await refresh();
  }

  async function convertIdea(idea: IdeaDTO) {
    await fetch("/api/ideas/convert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ideaId: idea.id,
        workspaceId: wid,
        channelIds: data?.channels[0] ? [data.channels[0].id] : [],
      }),
    });
    await refresh();
    showToast("Idea converted to Content Item");
  }

  async function createGroup(name: string) {
    await fetch("/api/idea-groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceId: wid,
        name,
        sortOrder: data?.ideaGroups.length ?? 0,
      }),
    });
    await refresh();
    showToast(`Group "${name}" created`);
  }

  async function deleteGroup(group: IdeaGroupDTO) {
    await fetch(`/api/idea-groups?id=${group.id}&workspaceId=${wid}`, {
      method: "DELETE",
    });
    await refresh();
    showToast(`Group "${group.name}" deleted`);
  }

  async function saveContent(payload: {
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
  }) {
    const method = payload.id ? "PATCH" : "POST";
    await fetch("/api/content", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, workspaceId: wid }),
    });
    await refresh();
    showToast(payload.id ? "Post updated" : "Post created");
  }

  async function deleteContent(id: string) {
    await fetch(`/api/content?id=${id}&workspaceId=${wid}`, {
      method: "DELETE",
    });
    await refresh();
    showToast("Post deleted");
  }

  async function changeContentStatus(item: ContentItemDTO, status: string) {
    await fetch("/api/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, workspaceId: wid, status }),
    });
    await refresh();
    showToast(`Moved to ${status}`);
  }

  async function rescheduleContent(item: ContentItemDTO, newDateTime: string) {
    await fetch("/api/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        workspaceId: wid,
        scheduledAt: newDateTime,
        status: item.status === "draft" ? "scheduled" : item.status,
      }),
    });
    await refresh();
    showToast("Post rescheduled");
  }

  async function createTask(payload: {
    contentItemId?: string | null;
    dueDate?: string | null;
    priority: "low" | "medium" | "high";
    title: string;
  }) {
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, workspaceId: wid }),
    });
    await refresh();
    showToast("Task added");
  }

  async function toggleTask(task: TaskDTO) {
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: task.id,
        workspaceId: wid,
        status: task.status === "done" ? "open" : "done",
      }),
    });
    await refresh();
  }

  async function deleteTask(id: string) {
    await fetch(`/api/tasks?id=${id}&workspaceId=${wid}`, { method: "DELETE" });
    await refresh();
    showToast("Task deleted");
  }

  async function createResource(
    entity: "channel" | "pillar" | "template" | "hashtagSet",
    payload: Record<string, unknown>
  ) {
    await fetch("/api/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, workspaceId: wid, data: payload }),
    });
    await refresh();
    showToast("Saved");
  }

  async function deleteResource(
    entity: "channel" | "pillar" | "template" | "hashtagSet",
    id: string
  ) {
    await fetch(`/api/resources?entity=${entity}&id=${id}&workspaceId=${wid}`, {
      method: "DELETE",
    });
    await refresh();
    showToast("Deleted");
  }

  async function uploadMedia(file: File, tags: string) {
    const fd = new FormData();
    fd.append("workspaceId", wid);
    fd.append("tags", tags);
    fd.append("file", file);
    const res = await fetch("/api/media", { method: "POST", body: fd });
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      showToast(err?.error || "Upload failed");
      return;
    }
    await refresh();
    showToast("Asset uploaded");
  }

  async function deleteMedia(id: string) {
    await fetch(`/api/media?id=${id}&workspaceId=${wid}`, { method: "DELETE" });
    await refresh();
    showToast("Asset deleted");
  }

  async function applyTemplateAsIdea(tpl: TemplateDTO) {
    const firstGroup = data?.ideaGroups[0]?.id;
    if (!firstGroup) {
      return;
    }
    await saveIdea({
      title: tpl.name,
      body: `${tpl.hookPattern}\n\n${tpl.bodyStructure}\n\nCTA: ${tpl.ctaPrompt}`,
      groupId: firstGroup,
      pillarId: tpl.pillarId,
      tags: ["template", tpl.platform],
      coverMediaId: null,
      coverUrl: null,
    });
    setActiveTab("ideas");
  }

  async function applyTemplateAsContent(tpl: TemplateDTO) {
    await saveContent({
      title: tpl.name,
      masterCaption: `${tpl.hookPattern}\n\n${tpl.bodyStructure}\n\n${tpl.ctaPrompt}`,
      status: "draft",
      pillarId: tpl.pillarId,
      scheduledAt: null,
      tags: ["template"],
      coverUrl: null,
      mediaAssetIds: [],
      targets: [],
    });
    setActiveTab("content");
  }

  function openContentById(id: string) {
    const found = data?.contentItems.find((c) => c.id === id);
    if (found) {
      setContentModal({ open: true, item: found });
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col p-3.5">
      {/* Brand */}
      <div className="mb-4 flex items-center justify-between px-2">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-xl font-bold text-white shadow-sm"
            style={{
              background: "linear-gradient(135deg, #1A56F0 0%, #08AEEA 100%)",
            }}
          >
            T
          </div>
          <span className="text-lg font-bold tracking-tight text-[var(--text)]">
            Tracky
          </span>
        </div>
        <button
          aria-label="Close sidebar"
          className="rounded-lg p-1 hover:bg-[var(--surface-hover)] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          type="button"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary + New Button (matching Buffer layout with blue-cyan gradient) */}
      <button
        className="tracky-gradient-btn mb-5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold"
        onClick={() =>
          setContentModal({ open: true, item: null, defaultStatus: "draft" })
        }
        type="button"
      >
        <Plus className="h-4 w-4" />
        New
      </button>

      {/* Nav Items */}
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold transition ${
                active
                  ? "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-sm"
                  : "border border-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
              }`}
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 ${active ? "text-[var(--brand-solid)]" : ""}`}
                />
                {item.label}
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="rounded-full bg-[var(--surface-hover)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Channels List */}
      <div className="tracky-scroll mt-6 flex-1 overflow-y-auto">
        <p className="mb-2 px-3 text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
          Channels
        </p>
        <div className="space-y-1">
          {data.channels.map((ch) => {
            const meta = getPlatformMeta(ch.platform);
            const count = data.contentItems.filter(
              (c) =>
                c.status !== "posted" &&
                c.targets.some((t) => t.channelId === ch.id)
            ).length;
            const selected = channelFilter === ch.id;
            return (
              <button
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  selected
                    ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                }`}
                key={ch.id}
                onClick={() => {
                  setChannelFilter(selected ? "all" : ch.id);
                  if (activeTab !== "calendar" && activeTab !== "content") {
                    setActiveTab("content");
                  }
                  setMobileMenuOpen(false);
                }}
                type="button"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[9px] font-bold text-white"
                    style={{ backgroundColor: ch.color || meta.color }}
                  >
                    {meta.short}
                  </span>
                  <span className="truncate">{ch.handle}</span>
                </span>
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer: Workspace Switcher + Theme Toggle + User */}
      <div className="mt-3 space-y-2.5 border-t border-[var(--border)] pt-3">
        {data.workspaces.length > 1 && (
          <select
            aria-label="Switch workspace"
            className="tracky-input py-1.5 text-xs"
            onChange={(e) => {
              setActiveWorkspaceId(e.target.value);
              loadSnapshot(e.target.value);
            }}
            value={data.activeWorkspace.id}
          >
            {data.workspaces.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name}
              </option>
            ))}
          </select>
        )}

        <div className="flex items-center justify-between px-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[var(--text)]">
              {data.user.name}
            </p>
            <p className="truncate text-[11px] text-[var(--text-muted)]">
              {data.activeWorkspace.name}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
              className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
              onClick={toggleTheme}
              type="button"
            >
              {darkMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <button
              aria-label="Sign out"
              className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500"
              onClick={async () => {
                await authClient.signOut();
                setData(null);
              }}
              type="button"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-shell)]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-[var(--border)] bg-[var(--bg-shell)] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex bg-slate-900/40 lg:hidden">
          <aside className="h-full w-[260px] bg-[var(--bg-shell)] shadow-2xl">
            {sidebarContent}
          </aside>
          <button
            aria-label="Close navigation menu"
            className="flex-1"
            onClick={() => setMobileMenuOpen(false)}
            type="button"
          />
        </div>
      )}

      {/* Main Content Container */}
      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4 lg:p-5">
        {/* Mobile topbar */}
        <div className="mb-3 flex items-center justify-between px-1 lg:hidden">
          <button
            aria-label="Open menu"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2"
            onClick={() => setMobileMenuOpen(true)}
            type="button"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-base font-bold text-[var(--text)]">Tracky</span>
          <button
            aria-label="Toggle theme"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2"
            onClick={toggleTheme}
            type="button"
          >
            {darkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Rounded white main workspace card (shadcn/ui layered border-shadow) */}
        <main className="tracky-card flex-1 overflow-x-hidden rounded-2xl p-5 sm:p-7">
          {activeTab === "home" && (
            <HomeView
              data={data}
              onNavigate={(tab) => setActiveTab(tab as NavTab)}
              onNewContent={() =>
                setContentModal({
                  open: true,
                  item: null,
                  defaultStatus: "draft",
                })
              }
              onNewIdea={() =>
                setIdeaModal({
                  open: true,
                  idea: null,
                  defaultGroupId: data.ideaGroups[0]?.id,
                })
              }
              onOpenContent={(item) => setContentModal({ open: true, item })}
              onOpenIdea={(idea) => setIdeaModal({ open: true, idea })}
              onToggleTask={toggleTask}
            />
          )}

          {activeTab === "ideas" && (
            <IdeasView
              data={data}
              onConvertIdea={convertIdea}
              onCreateGroup={createGroup}
              onDeleteGroup={deleteGroup}
              onMoveIdea={moveIdea}
              onNewIdea={(groupId) =>
                setIdeaModal({
                  open: true,
                  idea: null,
                  defaultGroupId: groupId,
                })
              }
              onOpenContentById={openContentById}
              onOpenIdea={(idea) => setIdeaModal({ open: true, idea })}
            />
          )}

          {activeTab === "content" && (
            <ContentView
              channelFilter={channelFilter}
              data={data}
              onChangeStatus={changeContentStatus}
              onCopyCaption={handleCopy}
              onNewContent={(status) =>
                setContentModal({
                  open: true,
                  item: null,
                  defaultStatus: status,
                })
              }
              onOpenContent={(item) => setContentModal({ open: true, item })}
              onSetChannelFilter={setChannelFilter}
            />
          )}

          {activeTab === "calendar" && (
            <CalendarView
              channelFilter={channelFilter}
              data={data}
              onNewContentOnDate={(dateKey) =>
                setContentModal({
                  open: true,
                  item: null,
                  defaultStatus: "scheduled",
                  defaultDate: dateKey,
                })
              }
              onOpenContent={(item) => setContentModal({ open: true, item })}
              onReschedule={rescheduleContent}
              onSetChannelFilter={setChannelFilter}
            />
          )}

          {activeTab === "tasks" && (
            <TasksView
              data={data}
              onCreateTask={createTask}
              onDeleteTask={deleteTask}
              onOpenContentById={openContentById}
              onToggleTask={toggleTask}
            />
          )}

          {activeTab === "templates" && (
            <TemplatesView
              data={data}
              onCopy={handleCopy}
              onCreateHashtagSet={(payload) =>
                createResource("hashtagSet", payload)
              }
              onCreateTemplate={(payload) =>
                createResource("template", payload)
              }
              onDeleteResource={(entity, id) => deleteResource(entity, id)}
              onUseTemplateAsContent={applyTemplateAsContent}
              onUseTemplateAsIdea={applyTemplateAsIdea}
            />
          )}

          {activeTab === "media" && (
            <MediaView
              data={data}
              onDeleteMedia={deleteMedia}
              onUploadMedia={uploadMedia}
            />
          )}

          {activeTab === "settings" && (
            <SettingsView
              data={data}
              onCreateChannel={(payload) => createResource("channel", payload)}
              onCreatePillar={(payload) => createResource("pillar", payload)}
              onCreateWorkspace={async (name, timezone) => {
                const res = await fetch("/api/workspace", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ name, timezone }),
                });
                if (res.ok) {
                  const json = (await res.json()) as WorkspaceSnapshot;
                  setData(json);
                  setActiveWorkspaceId(json.activeWorkspace.id);
                  showToast(`Created workspace "${name}"`);
                }
              }}
              onDeleteResource={(entity, id) => deleteResource(entity, id)}
              onUpdateWorkspace={async (name, timezone) => {
                await fetch("/api/workspace", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id: wid, name, timezone }),
                });
                await refresh();
                showToast("Workspace saved");
              }}
            />
          )}
        </main>
      </div>

      {/* Idea Modal */}
      {ideaModal.open && (
        <IdeaModal
          data={data}
          defaultGroupId={ideaModal.defaultGroupId}
          idea={ideaModal.idea}
          onClose={() => setIdeaModal({ open: false, idea: null })}
          onConvert={convertIdea}
          onDelete={deleteIdea}
          onSave={saveIdea}
        />
      )}

      {/* Content Item Modal */}
      {contentModal.open && (
        <ContentModal
          data={data}
          defaultDate={contentModal.defaultDate}
          defaultStatus={contentModal.defaultStatus}
          item={contentModal.item}
          onAddSubtask={async (contentItemId, title) => {
            await createTask({ contentItemId, title, priority: "medium" });
          }}
          onClose={() => setContentModal({ open: false, item: null })}
          onCopy={handleCopy}
          onDelete={deleteContent}
          onSave={saveContent}
          onToggleTask={toggleTask}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="tracky-modal-in fixed right-5 bottom-5 z-50 rounded-xl bg-[var(--text)] px-4 py-2.5 text-xs font-semibold text-[var(--surface)] shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
