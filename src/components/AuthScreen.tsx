import {
  ArrowRight,
  CalendarDays,
  CheckSquare,
  Kanban,
  Layers,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

interface AuthScreenProps {
  onSuccess: () => Promise<void>;
}

const FEATURES = [
  { icon: Kanban, label: "Custom Idea Kanban" },
  { icon: CalendarDays, label: "Drag-to-Reschedule" },
  { icon: Layers, label: "Multi-Channel Copy" },
  { icon: CheckSquare, label: "Linked Checklists" },
];

export function AuthScreen({ onSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "signin") {
        const res = await authClient.signIn.email({ email, password });
        if (res.error) {
          setError(
            res.error.message ||
              "Email or password is incorrect. Check both fields and try again."
          );
          return;
        }
      } else {
        const res = await authClient.signUp.email({
          email,
          password,
          name: name.trim() || email.split("@")[0] || "Creator",
        });
        if (res.error) {
          setError(
            res.error.message ||
              "Unable to create account. Check your email and try again."
          );
          return;
        }
      }
      await onSuccess();
    } catch {
      setError("Unable to sign in. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDemo() {
    setError(null);
    setDemoBusy(true);
    try {
      const res = await fetch("/api/demo", { method: "POST" });
      if (!res.ok) {
        setError("Unable to open Demo Workspace. Try again in a moment.");
        return;
      }
      await onSuccess();
    } catch {
      setError(
        "Unable to reach the server. Check your connection and try again."
      );
    } finally {
      setDemoBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[var(--bg-shell)] p-4 sm:p-6">
      <div className="tracky-card grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl bg-[var(--surface)] shadow-[var(--shadow-float)] lg:grid-cols-12">
        {/* Leading brand panel: compact on mobile so the form stays above the fold */}
        <section
          className="relative flex min-w-0 flex-col justify-between overflow-hidden p-6 text-white sm:p-8 lg:col-span-6 lg:min-h-[600px] lg:p-10"
          style={{
            background: "linear-gradient(135deg, #1A56F0 0%, #08AEEA 100%)",
          }}
        >
          <div className="pointer-events-none absolute -top-24 -end-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -start-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

          {/* Brand mark */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-lg font-bold backdrop-blur">
              T
            </div>
            <div className="min-w-0">
              <p className="truncate text-lg leading-tight font-bold tracking-tight">
                Tracky
              </p>
              <p className="truncate text-xs text-white/80">
                Social Media Content Manager
              </p>
            </div>
          </div>

          {/* Value prop */}
          <div className="relative z-10 mt-6 lg:my-auto lg:py-8">
            <span className="mb-3 hidden items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              Calm planning, zero API noise
            </span>
            <h1 className="max-w-[18ch] text-start text-2xl leading-[1.15] font-bold tracking-tight sm:text-3xl lg:text-[2.25rem]">
              Organize every idea, post, and channel in one workspace.
            </h1>
            <p className="mt-3 max-w-[44ch] text-start text-sm leading-relaxed text-white/85 sm:mt-4 sm:text-base">
              Kanban boards for brainstorming, multi-channel content calendars,
              reusable templates, hashtag vaults, and linked to-do checklists.
            </p>
          </div>

          {/* Feature highlights: hidden on narrow phones to keep form above the fold */}
          <div className="relative z-10 mt-6 hidden grid-cols-1 gap-3 text-xs sm:grid sm:grid-cols-2 lg:mt-0">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  className="flex min-w-0 items-center gap-2.5 rounded-xl bg-white/12 px-3.5 py-3 backdrop-blur"
                  key={feature.label}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 font-medium">{feature.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Trailing auth form panel */}
        <section className="flex min-w-0 flex-col justify-center bg-[var(--surface)] p-6 sm:p-8 lg:col-span-6 lg:min-h-[600px] lg:p-10">
          <div className="mx-auto w-full max-w-sm space-y-6">
            {/* Group 1: Heading */}
            <header className="space-y-1.5 text-start">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text)]">
                {mode === "signin" ? "Welcome back" : "Create your workspace"}
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                {mode === "signin"
                  ? "Sign in to manage your content calendar and ideas."
                  : "Start planning across every social channel in seconds."}
              </p>
            </header>

            {/* Group 2: Mode switcher + Email/Password form (Primary Action) */}
            <div className="space-y-5">
              <div
                aria-label="Authentication mode"
                className="flex rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1"
                role="tablist"
              >
                <button
                  aria-selected={mode === "signin"}
                  className={`flex-1 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    mode === "signin"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-[var(--shadow-sm)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                  }`}
                  onClick={() => {
                    setMode("signin");
                    setError(null);
                  }}
                  role="tab"
                  type="button"
                >
                  Sign In
                </button>
                <button
                  aria-selected={mode === "signup"}
                  className={`flex-1 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    mode === "signup"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-[var(--shadow-sm)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                  }`}
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                  }}
                  role="tab"
                  type="button"
                >
                  Sign Up
                </button>
              </div>

              <form className="space-y-4" onSubmit={handleSubmit}>
                {mode === "signup" && (
                  <div className="space-y-1.5">
                    <label
                      className="block text-start text-xs font-semibold text-[var(--text-secondary)]"
                      htmlFor="auth-name"
                    >
                      Full Name
                    </label>
                    <input
                      autoComplete="name"
                      className="tracky-input"
                      id="auth-name"
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      required
                      type="text"
                      value={name}
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    className="block text-start text-xs font-semibold text-[var(--text-secondary)]"
                    htmlFor="auth-email"
                  >
                    Email
                  </label>
                  <input
                    autoComplete="email"
                    className="tracky-input"
                    id="auth-email"
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@studio.com"
                    required
                    type="email"
                    value={email}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    className="block text-start text-xs font-semibold text-[var(--text-secondary)]"
                    htmlFor="auth-password"
                  >
                    Password
                  </label>
                  <input
                    autoComplete={
                      mode === "signin" ? "current-password" : "new-password"
                    }
                    className="tracky-input"
                    id="auth-password"
                    minLength={8}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    type="password"
                    value={password}
                  />
                  {mode === "signup" && (
                    <p className="text-start text-xs text-[var(--text-muted)]">
                      Use at least 8 characters.
                    </p>
                  )}
                </div>

                {error && (
                  <p
                    className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-start text-xs font-medium text-red-600"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <button
                  className="tracky-gradient-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
                  disabled={busy}
                  type="submit"
                >
                  {busy && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
                  <span>
                    {mode === "signin" ? "Sign In" : "Create Account"}
                  </span>
                </button>
              </form>
            </div>

            {/* Group 3: Secondary Demo Workspace exploration */}
            <div className="space-y-3 border-t border-[var(--border)] pt-5">
              <p className="text-center text-xs text-[var(--text-muted)]">
                Want to explore first? No signup required.
              </p>
              <button
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] ps-4 pe-3.5 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-hover)] disabled:opacity-60"
                disabled={demoBusy}
                onClick={handleDemo}
                type="button"
              >
                {demoBusy ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 shrink-0 text-[var(--brand-solid)]" />
                )}
                <span>Try Demo Workspace</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] rtl:-scale-x-100" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
