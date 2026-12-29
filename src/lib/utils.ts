import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid(prefix = "id"): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    ""
  );
  return `${prefix}_${hex}`;
}

export function safeParseTags(raw: string | null | undefined): string[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export interface PlatformMeta {
  color: string;
  id: string;
  label: string;
  short: string;
}

export const PLATFORMS: PlatformMeta[] = [
  { id: "instagram", label: "Instagram", short: "IG", color: "#E1306C" },
  { id: "tiktok", label: "TikTok", short: "TT", color: "#111827" },
  { id: "x", label: "X / Twitter", short: "X", color: "#0F172A" },
  { id: "linkedin", label: "LinkedIn", short: "IN", color: "#0A66C2" },
  { id: "youtube", label: "YouTube", short: "YT", color: "#DC2626" },
  { id: "threads", label: "Threads", short: "TH", color: "#1F2937" },
  { id: "bluesky", label: "Bluesky", short: "BS", color: "#0284C7" },
  { id: "facebook", label: "Facebook", short: "FB", color: "#1877F2" },
];

export function getPlatformMeta(platformId: string): PlatformMeta {
  return (
    PLATFORMS.find((p) => p.id === platformId) ?? {
      id: platformId,
      label: platformId,
      short: platformId.slice(0, 2).toUpperCase(),
      color: "#1A56F0",
    }
  );
}

export const CONTENT_STATUSES = [
  {
    id: "draft",
    label: "Draft",
    color: "#64748B",
    bg: "rgba(100,116,139,0.12)",
  },
  { id: "ready", label: "Ready", color: "#0284C7", bg: "rgba(2,132,199,0.12)" },
  {
    id: "scheduled",
    label: "Scheduled",
    color: "#1A56F0",
    bg: "rgba(26,86,240,0.12)",
  },
  {
    id: "posted",
    label: "Posted",
    color: "#059669",
    bg: "rgba(5,150,105,0.12)",
  },
] as const;

export function getStatusMeta(status: string) {
  return CONTENT_STATUSES.find((s) => s.id === status) ?? CONTENT_STATUSES[0];
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) {
    return "Unscheduled";
  }
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) {
    return "Unscheduled";
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function toLocalDateKey(isoOrDate: Date | string): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
