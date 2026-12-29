import { Image as ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import type { WorkspaceSnapshot } from "@/lib/types";
import { formatBytes } from "@/lib/utils";

interface MediaViewProps {
  data: WorkspaceSnapshot;
  onDeleteMedia: (id: string) => Promise<void>;
  onUploadMedia: (file: File, tags: string) => Promise<void>;
}

export function MediaView({
  data,
  onUploadMedia,
  onDeleteMedia,
}: MediaViewProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [tags, setTags] = useState("");
  const [uploading, setUploading] = useState(false);
  const [tagFilter, setTagFilter] = useState("all");

  const allTags = Array.from(
    new Set(data.mediaAssets.flatMap((m) => m.tags))
  ).sort();
  const filtered = data.mediaAssets.filter((m) =>
    tagFilter === "all" ? true : m.tags.includes(tagFilter)
  );

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    setUploading(true);
    try {
      await onUploadMedia(file, tags);
      setTags("");
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="tracky-panel-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Media Library
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Stored in Cloudflare D1 free tier (PNG, JPG, WebP, GIF, SVG up to 2
            MB).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            className="tracky-input max-w-[200px]"
            onChange={(e) => setTags(e.target.value)}
            placeholder="Tags (comma-separated)"
            type="text"
            value={tags}
          />
          <input
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            className="hidden"
            onChange={handleFileChange}
            ref={inputRef}
            type="file"
          />
          <button
            className="tracky-gradient-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Upload Asset
          </button>
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold ${
              tagFilter === "all"
                ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                : "bg-[var(--surface-subtle)] text-[var(--text-muted)]"
            }`}
            onClick={() => setTagFilter("all")}
            type="button"
          >
            All ({data.mediaAssets.length})
          </button>
          {allTags.map((t) => (
            <button
              className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold ${
                tagFilter === t
                  ? "bg-[var(--brand-soft)] text-[var(--brand-solid)]"
                  : "bg-[var(--surface-subtle)] text-[var(--text-muted)]"
              }`}
              key={t}
              onClick={() => setTagFilter(t)}
              type="button"
            >
              #{t}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="tracky-card rounded-2xl p-12 text-center">
          <ImageIcon className="mx-auto mb-2 h-8 w-8 text-[var(--text-muted)]" />
          <p className="text-sm font-semibold text-[var(--text)]">
            No media assets yet
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Upload images or short videos to reuse across Ideas and Posts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((asset) => (
            <div
              className="tracky-card flex flex-col overflow-hidden rounded-2xl"
              key={asset.id}
            >
              <div className="flex aspect-video items-center justify-center overflow-hidden bg-[var(--surface-subtle)]">
                {asset.mimeType.startsWith("video/") ? (
                  // biome-ignore lint/a11y/useMediaCaption: User-uploaded preview clip
                  <video
                    className="h-full w-full object-cover"
                    controls
                    src={asset.previewUrl ?? `/api/media/${asset.id}`}
                  />
                ) : (
                  <img
                    alt={asset.filename}
                    className="tracky-img h-full w-full object-cover"
                    src={asset.previewUrl ?? `/api/media/${asset.id}`}
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-3.5">
                <div>
                  <p className="truncate text-xs font-bold text-[var(--text)]">
                    {asset.filename}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    {formatBytes(asset.sizeBytes)}
                  </p>
                  {asset.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {asset.tags.map((t) => (
                        <span
                          className="rounded bg-[var(--surface-hover)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                          key={t}
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  className="mt-3 flex cursor-pointer items-center gap-1 border-t border-[var(--border)] pt-2 text-[11px] font-semibold text-red-500 hover:underline"
                  onClick={() => onDeleteMedia(asset.id)}
                  type="button"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
