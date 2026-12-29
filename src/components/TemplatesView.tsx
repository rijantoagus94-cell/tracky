import { Copy, Hash, LayoutTemplate, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { TemplateDTO, WorkspaceSnapshot } from "@/lib/types";
import { getPlatformMeta } from "@/lib/utils";

interface TemplatesViewProps {
  data: WorkspaceSnapshot;
  onCopy: (text: string) => void;
  onCreateHashtagSet: (payload: {
    hashtags: string;
    name: string;
    pillarId: string | null;
  }) => Promise<void>;
  onCreateTemplate: (payload: {
    bodyStructure: string;
    ctaPrompt: string;
    hookPattern: string;
    name: string;
    pillarId: string | null;
    platform: string;
  }) => Promise<void>;
  onDeleteResource: (
    entity: "template" | "hashtagSet",
    id: string
  ) => Promise<void>;
  onUseTemplateAsContent: (tpl: TemplateDTO) => Promise<void>;
  onUseTemplateAsIdea: (tpl: TemplateDTO) => Promise<void>;
}

export function TemplatesView({
  data,
  onCopy,
  onCreateTemplate,
  onCreateHashtagSet,
  onDeleteResource,
  onUseTemplateAsIdea,
  onUseTemplateAsContent,
}: TemplatesViewProps) {
  const [tab, setTab] = useState<"templates" | "hashtags">("templates");
  const [showForm, setShowForm] = useState(false);

  // Template form
  const [tplName, setTplName] = useState("");
  const [tplPlatform, setTplPlatform] = useState("instagram");
  const [tplPillar, setTplPillar] = useState("");
  const [tplHook, setTplHook] = useState("");
  const [tplBody, setTplBody] = useState("");
  const [tplCta, setTplCta] = useState("");

  // Hashtag form
  const [hsName, setHsName] = useState("");
  const [hsPillar, setHsPillar] = useState("");
  const [hsTags, setHsTags] = useState("");

  async function handleSaveTemplate(e: React.FormEvent) {
    e.preventDefault();
    await onCreateTemplate({
      name: tplName.trim(),
      platform: tplPlatform,
      pillarId: tplPillar || null,
      hookPattern: tplHook.trim(),
      bodyStructure: tplBody.trim(),
      ctaPrompt: tplCta.trim(),
    });
    setTplName("");
    setTplHook("");
    setTplBody("");
    setTplCta("");
    setShowForm(false);
  }

  async function handleSaveHashtags(e: React.FormEvent) {
    e.preventDefault();
    await onCreateHashtagSet({
      name: hsName.trim(),
      pillarId: hsPillar || null,
      hashtags: hsTags.trim(),
    });
    setHsName("");
    setHsTags("");
    setShowForm(false);
  }

  return (
    <div className="tracky-panel-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Templates & Hashtag Vault
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Reuse proven hook structures and curated hashtag groups with one
            click.
          </p>
        </div>
        <button
          className="tracky-gradient-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
          onClick={() => setShowForm((v) => !v)}
          type="button"
        >
          <Plus className="h-4 w-4" />
          {tab === "templates" ? "New Template" : "New Hashtag Set"}
        </button>
      </div>

      <div className="flex items-center gap-2 border-b border-[var(--border)] pb-2">
        <button
          className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
            tab === "templates"
              ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
              : "text-[var(--text-muted)] hover:text-[var(--text)]"
          }`}
          onClick={() => {
            setTab("templates");
            setShowForm(false);
          }}
          type="button"
        >
          <LayoutTemplate className="h-3.5 w-3.5" />
          Templates ({data.templates.length})
        </button>
        <button
          className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
            tab === "hashtags"
              ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
              : "text-[var(--text-muted)] hover:text-[var(--text)]"
          }`}
          onClick={() => {
            setTab("hashtags");
            setShowForm(false);
          }}
          type="button"
        >
          <Hash className="h-3.5 w-3.5" />
          Hashtag Vault ({data.hashtagSets.length})
        </button>
      </div>

      {showForm && tab === "templates" && (
        <form
          className="tracky-card space-y-3 rounded-2xl p-5"
          onSubmit={handleSaveTemplate}
        >
          <h3 className="text-sm font-bold text-[var(--text)]">
            Create Template
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              className="tracky-input"
              onChange={(e) => setTplName(e.target.value)}
              placeholder="Template name"
              required
              value={tplName}
            />
            <select
              className="tracky-input"
              onChange={(e) => setTplPlatform(e.target.value)}
              value={tplPlatform}
            >
              <option value="general">General</option>
              <option value="instagram">Instagram</option>
              <option value="linkedin">LinkedIn</option>
              <option value="x">X / Twitter</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
            </select>
            <select
              className="tracky-input"
              onChange={(e) => setTplPillar(e.target.value)}
              value={tplPillar}
            >
              <option value="">Any Pillar</option>
              {data.pillars.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <input
            className="tracky-input"
            onChange={(e) => setTplHook(e.target.value)}
            placeholder="Hook pattern (e.g. Stop [habit]. Try [alternative] instead.)"
            required
            value={tplHook}
          />
          <textarea
            className="tracky-input min-h-[80px]"
            onChange={(e) => setTplBody(e.target.value)}
            placeholder="Body structure..."
            required
            value={tplBody}
          />
          <input
            className="tracky-input"
            onChange={(e) => setTplCta(e.target.value)}
            placeholder="CTA prompt"
            value={tplCta}
          />
          <div className="flex justify-end gap-2">
            <button
              className="cursor-pointer rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold"
              onClick={() => setShowForm(false)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="tracky-gradient-btn cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold"
              type="submit"
            >
              Save Template
            </button>
          </div>
        </form>
      )}

      {showForm && tab === "hashtags" && (
        <form
          className="tracky-card space-y-3 rounded-2xl p-5"
          onSubmit={handleSaveHashtags}
        >
          <h3 className="text-sm font-bold text-[var(--text)]">
            Create Hashtag Set
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <input
              className="tracky-input"
              onChange={(e) => setHsName(e.target.value)}
              placeholder="Set name (e.g. Weekly Tips)"
              required
              value={hsName}
            />
            <select
              className="tracky-input"
              onChange={(e) => setHsPillar(e.target.value)}
              value={hsPillar}
            >
              <option value="">Any Pillar</option>
              {data.pillars.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <textarea
            className="tracky-input min-h-[70px]"
            onChange={(e) => setHsTags(e.target.value)}
            placeholder="#ContentStrategy #CreatorLife #SocialMedia"
            required
            value={hsTags}
          />
          <div className="flex justify-end gap-2">
            <button
              className="cursor-pointer rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold"
              onClick={() => setShowForm(false)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="tracky-gradient-btn cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold"
              type="submit"
            >
              Save Hashtag Set
            </button>
          </div>
        </form>
      )}

      {tab === "templates" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.templates.map((tpl) => {
            const pillar = data.pillars.find((p) => p.id === tpl.pillarId);
            const meta =
              tpl.platform === "general" ? null : getPlatformMeta(tpl.platform);
            return (
              <div
                className="tracky-card flex flex-col justify-between gap-4 rounded-2xl p-5"
                key={tpl.id}
              >
                <div>
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {meta && (
                        <span
                          className="rounded px-2 py-0.5 text-[10px] font-bold text-white"
                          style={{ backgroundColor: meta.color }}
                        >
                          {meta.label}
                        </span>
                      )}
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
                    <button
                      aria-label={`Delete template ${tpl.name}`}
                      className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500"
                      onClick={() => onDeleteResource("template", tpl.id)}
                      type="button"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <h3 className="text-base font-bold text-[var(--text)]">
                    {tpl.name}
                  </h3>
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5">
                      <span className="text-[10px] font-bold tracking-wider text-[var(--brand-solid)] uppercase">
                        Hook
                      </span>
                      <p className="mt-0.5 text-[var(--text)]">
                        {tpl.hookPattern}
                      </p>
                    </div>
                    <p className="leading-relaxed whitespace-pre-line text-[var(--text-secondary)]">
                      {tpl.bodyStructure}
                    </p>
                    {tpl.ctaPrompt && (
                      <p className="text-[var(--text-muted)] italic">
                        CTA: {tpl.ctaPrompt}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 border-t border-[var(--border)] pt-3">
                  <button
                    className="flex-1 cursor-pointer rounded-xl border border-[var(--border)] py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
                    onClick={() => onUseTemplateAsIdea(tpl)}
                    type="button"
                  >
                    Use as Idea
                  </button>
                  <button
                    className="tracky-gradient-btn flex-1 cursor-pointer rounded-xl py-2 text-xs font-semibold"
                    onClick={() => onUseTemplateAsContent(tpl)}
                    type="button"
                  >
                    Use as Post
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.hashtagSets.map((set) => {
            const pillar = data.pillars.find((p) => p.id === set.pillarId);
            return (
              <div
                className="tracky-card flex flex-col justify-between gap-4 rounded-2xl p-5"
                key={set.id}
              >
                <div>
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[var(--text)]">
                      {set.name}
                    </h3>
                    <button
                      aria-label={`Delete hashtag set ${set.name}`}
                      className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500"
                      onClick={() => onDeleteResource("hashtagSet", set.id)}
                      type="button"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {pillar && (
                    <span
                      className="mb-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        color: pillar.color,
                        backgroundColor: `${pillar.color}1A`,
                      }}
                    >
                      {pillar.name}
                    </span>
                  )}
                  <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {set.hashtags}
                  </p>
                </div>
                <button
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
                  onClick={() => onCopy(set.hashtags)}
                  type="button"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Hashtags
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
