import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { WorkspaceSnapshot } from "@/lib/types";
import { getPlatformMeta, PLATFORMS } from "@/lib/utils";

interface SettingsViewProps {
  data: WorkspaceSnapshot;
  onCreateChannel: (payload: {
    color: string;
    handle: string;
    name: string;
    platform: string;
    weeklyGoal: number;
  }) => Promise<void>;
  onCreatePillar: (payload: {
    color: string;
    description: string;
    name: string;
  }) => Promise<void>;
  onCreateWorkspace: (name: string, timezone: string) => Promise<void>;
  onDeleteResource: (entity: "channel" | "pillar", id: string) => Promise<void>;
  onUpdateWorkspace: (name: string, timezone: string) => Promise<void>;
}

export function SettingsView({
  data,
  onUpdateWorkspace,
  onCreateWorkspace,
  onCreateChannel,
  onCreatePillar,
  onDeleteResource,
}: SettingsViewProps) {
  const [wsName, setWsName] = useState(data.activeWorkspace.name);
  const [wsTz, setWsTz] = useState(data.activeWorkspace.timezone);
  const [newWsName, setNewWsName] = useState("");

  // Channel form
  const [chPlatform, setChPlatform] = useState("instagram");
  const [chName, setChName] = useState("");
  const [chHandle, setChHandle] = useState("");
  const [chGoal, setChGoal] = useState(3);

  // Pillar form
  const [pilName, setPilName] = useState("");
  const [pilColor, setPilColor] = useState("#1A56F0");
  const [pilDesc, setPilDesc] = useState("");

  return (
    <div className="tracky-panel-in max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
          Workspace Settings
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Configure your Workspace, virtual social Channels, and Content
          Pillars.
        </p>
      </div>

      {/* Workspace Settings */}
      <section className="tracky-card space-y-4 rounded-2xl p-5">
        <h2 className="text-base font-bold text-[var(--text)]">Workspace</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              htmlFor="ws-name"
            >
              Workspace Name
            </label>
            <input
              className="tracky-input"
              id="ws-name"
              onChange={(e) => setWsName(e.target.value)}
              value={wsName}
            />
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              htmlFor="ws-tz"
            >
              Timezone
            </label>
            <input
              className="tracky-input"
              id="ws-tz"
              onChange={(e) => setWsTz(e.target.value)}
              placeholder="UTC"
              value={wsTz}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            className="tracky-gradient-btn cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold"
            onClick={() => onUpdateWorkspace(wsName.trim(), wsTz.trim())}
            type="button"
          >
            Save Workspace
          </button>
          <div className="flex items-center gap-2">
            <input
              className="tracky-input max-w-[180px]"
              onChange={(e) => setNewWsName(e.target.value)}
              placeholder="New workspace name"
              value={newWsName}
            />
            <button
              className="flex cursor-pointer items-center gap-1 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
              onClick={async () => {
                if (!newWsName.trim()) {
                  return;
                }
                await onCreateWorkspace(newWsName.trim(), wsTz || "UTC");
                setNewWsName("");
              }}
              type="button"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Workspace
            </button>
          </div>
        </div>
      </section>

      {/* Virtual Channels */}
      <section className="tracky-card space-y-4 rounded-2xl p-5">
        <div>
          <h2 className="text-base font-bold text-[var(--text)]">
            Virtual Channels
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Planning metadata only — Tracky never connects to external social
            media APIs.
          </p>
        </div>

        <div className="divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)]">
          {data.channels.map((ch) => {
            const meta = getPlatformMeta(ch.platform);
            return (
              <div
                className="flex items-center justify-between gap-3 bg-[var(--surface-subtle)] px-4 py-3"
                key={ch.id}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white"
                    style={{ backgroundColor: ch.color || meta.color }}
                  >
                    {meta.short}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[var(--text)]">
                      {ch.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {meta.label} · {ch.handle} · Goal: {ch.weeklyGoal}/week
                    </p>
                  </div>
                </div>
                <button
                  aria-label={`Delete channel ${ch.name}`}
                  className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500"
                  onClick={() => onDeleteResource("channel", ch.id)}
                  type="button"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>

        <form
          className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-12"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!chName.trim()) {
              return;
            }
            const meta = getPlatformMeta(chPlatform);
            await onCreateChannel({
              platform: chPlatform,
              name: chName.trim(),
              handle: chHandle.trim() || `@${chName.trim().toLowerCase()}`,
              color: meta.color,
              weeklyGoal: chGoal,
            });
            setChName("");
            setChHandle("");
          }}
        >
          <select
            className="tracky-input sm:col-span-3"
            onChange={(e) => setChPlatform(e.target.value)}
            value={chPlatform}
          >
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <input
            className="tracky-input sm:col-span-3"
            onChange={(e) => setChName(e.target.value)}
            placeholder="Display name"
            required
            value={chName}
          />
          <input
            className="tracky-input sm:col-span-3"
            onChange={(e) => setChHandle(e.target.value)}
            placeholder="@handle"
            value={chHandle}
          />
          <input
            className="tracky-input sm:col-span-1"
            min={1}
            onChange={(e) => setChGoal(Number(e.target.value) || 1)}
            title="Weekly goal"
            type="number"
            value={chGoal}
          />
          <button
            className="tracky-gradient-btn flex cursor-pointer items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold sm:col-span-2"
            type="submit"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </form>
      </section>

      {/* Content Pillars */}
      <section className="tracky-card space-y-4 rounded-2xl p-5">
        <h2 className="text-base font-bold text-[var(--text)]">
          Content Pillars
        </h2>
        <div className="flex flex-wrap gap-2">
          {data.pillars.map((p) => (
            <div
              className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5"
              key={p.id}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: p.color }}
              />
              <span className="text-xs font-semibold text-[var(--text)]">
                {p.name}
              </span>
              <button
                aria-label={`Delete pillar ${p.name}`}
                className="cursor-pointer text-[var(--text-muted)] hover:text-red-500"
                onClick={() => onDeleteResource("pillar", p.id)}
                type="button"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        <form
          className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-12"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!pilName.trim()) {
              return;
            }
            await onCreatePillar({
              name: pilName.trim(),
              color: pilColor,
              description: pilDesc.trim(),
            });
            setPilName("");
            setPilDesc("");
          }}
        >
          <input
            className="tracky-input sm:col-span-3"
            onChange={(e) => setPilName(e.target.value)}
            placeholder="Pillar name"
            required
            value={pilName}
          />
          <input
            className="tracky-input sm:col-span-5"
            onChange={(e) => setPilDesc(e.target.value)}
            placeholder="Short description"
            value={pilDesc}
          />
          <input
            aria-label="Pillar color"
            className="h-9 w-full cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-1 sm:col-span-2"
            onChange={(e) => setPilColor(e.target.value)}
            type="color"
            value={pilColor}
          />
          <button
            className="tracky-gradient-btn flex cursor-pointer items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold sm:col-span-2"
            type="submit"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </form>
      </section>
    </div>
  );
}
