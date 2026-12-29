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
          setError(res.error.message || "Invalid email or password.");
          return;
        }
      } else {
        const res = await authClient.signUp.email({
          email,
          password,
          name: name.trim() || email.split("@")[0] || "Creator",
        });
        if (res.error) {
          setError(res.error.message || "Could not create account.");
          return;
        }
      }
      await onSuccess();
    } catch {
      setError("Something went wrong. Please try again.");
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
        setError("Could not launch Demo Workspace.");
        return;
      }
      await onSuccess();
    } catch {
      setError("Network error while launching Demo Workspace.");
    } finally {
      setDemoBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-shell)] p-4 sm:p-6">
      <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-float)] lg:grid-cols-12">
        {/* Left brand showcase using the blue-to-cyan gradient */}
        <div
          className="relative flex flex-col justify-between overflow-hidden p-8 text-white sm:p-10 lg:col-span-6"
          style={{
            background: "linear-gradient(135deg, #1A56F0 0%, #08AEEA 100%)",
          }}
        >
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-xl font-bold backdrop-blur">
              T
            </div>
            <div>
              <p className="text-xl leading-tight font-bold tracking-tight">
                Tracky
              </p>
              <p className="text-xs text-white/80">
                Social Media Content Manager
              </p>
            </div>
          </div>

          <div className="relative z-10 my-10">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
              <Sparkles className="h-3.5 w-3.5" />
              Calm planning, zero API noise
            </span>
            <h1 className="text-3xl leading-[1.15] font-bold tracking-tight sm:text-4xl">
              Organize every idea, post, and channel in one workspace.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
              Kanban boards for brainstorming, multi-channel content calendars,
              reusable templates, hashtag vaults, and linked to-do checklists.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2.5 rounded-xl bg-white/12 px-3.5 py-3 backdrop-blur">
              <Kanban className="h-4 w-4 shrink-0" />
              <span className="font-medium">Custom Idea Kanban</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-white/12 px-3.5 py-3 backdrop-blur">
              <CalendarDays className="h-4 w-4 shrink-0" />
              <span className="font-medium">Drag-to-Reschedule</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-white/12 px-3.5 py-3 backdrop-blur">
              <Layers className="h-4 w-4 shrink-0" />
              <span className="font-medium">Multi-Channel Copy</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-white/12 px-3.5 py-3 backdrop-blur">
              <CheckSquare className="h-4 w-4 shrink-0" />
              <span className="font-medium">Linked Checklists</span>
            </div>
          </div>
        </div>

        {/* Right auth form */}
        <div className="flex flex-col justify-center bg-[var(--surface)] p-8 sm:p-10 lg:col-span-6">
          <div className="mx-auto w-full max-w-sm">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              {mode === "signin" ? "Welcome back" : "Create your workspace"}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {mode === "signin"
                ? "Sign in to manage your content calendar and ideas."
                : "Start planning across every social channel in seconds."}
            </p>

            {/* Instant Demo Button */}
            <button
              className="tracky-gradient-btn mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
              disabled={demoBusy}
              onClick={handleDemo}
              type="button"
            >
              {demoBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Try Demo Workspace
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-[var(--text-muted)]">
              <div className="h-px flex-1 bg-[var(--border)]" />
              <span>OR CONTINUE WITH EMAIL</span>
              <div className="h-px flex-1 bg-[var(--border)]" />
            </div>

            <div className="mb-5 flex rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
              <button
                className={`flex-1 cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition ${
                  mode === "signin"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
                onClick={() => {
                  setMode("signin");
                  setError(null);
                }}
                type="button"
              >
                Sign In
              </button>
              <button
                className={`flex-1 cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition ${
                  mode === "signup"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
                onClick={() => {
                  setMode("signup");
                  setError(null);
                }}
                type="button"
              >
                Sign Up
              </button>
            </div>

            <form className="space-y-3.5" onSubmit={handleSubmit}>
              {mode === "signup" && (
                <div>
                  <label
                    className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
                    htmlFor="auth-name"
                  >
                    Full Name
                  </label>
                  <input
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

              <div>
                <label
                  className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
                  htmlFor="auth-email"
                >
                  Email
                </label>
                <input
                  className="tracky-input"
                  id="auth-email"
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  required
                  type="email"
                  value={email}
                />
              </div>

              <div>
                <label
                  className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
                  htmlFor="auth-password"
                >
                  Password
                </label>
                <input
                  className="tracky-input"
                  id="auth-password"
                  minLength={8}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                  type="password"
                  value={password}
                />
              </div>

              {error && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600">
                  {error}
                </p>
              )}

              <button
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--text)] px-4 py-2.5 text-sm font-semibold text-[var(--surface)] transition hover:opacity-90 disabled:opacity-60"
                disabled={busy}
                type="submit"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === "signin" ? "Sign In" : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
