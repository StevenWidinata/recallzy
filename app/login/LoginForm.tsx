"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { buttonClass } from "@/components/button";

type Mode = "signin" | "signup";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));

  // Someone who pressed "Make a quiz" on the front page is most likely new here.
  const [mode, setMode] = useState<Mode>(next.startsWith("/new") ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") ? "That link has expired or was already used. Log in with your password instead." : null,
  );
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    // Loaded only now, so the page itself opens faster on slow phones.
    const { createClient } = await import("@/lib/supabase/client");
    const supabase = createClient();

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(explain(error));
        setLoading(false);
        return;
      }
      router.replace(next);
      router.refresh();
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) {
      setError(explain(error));
      setLoading(false);
      return;
    }
    if (data.session) {
      router.replace(next);
      router.refresh();
      return;
    }
    setMessage(`We sent a link to ${email}. Open it to finish creating your account.`);
    setLoading(false);
  }

  const field =
    "mt-2 block min-h-12 w-full rounded-lg border border-control bg-surface px-3 text-base transition-colors hover:border-foreground";

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">
        {mode === "signin" ? "Log in" : "Create your account"}
      </h1>
      <p className="mt-3 text-muted">
        {mode === "signin" ? "Your quizzes and results are where you left them." : "It’s free, and it keeps your quizzes and results in one place."}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <label className="block">
          <span className="font-semibold">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
          />
        </label>

        <div>
          <label htmlFor="password" className="font-semibold">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              aria-describedby={mode === "signup" ? "password-hint" : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${field} pr-20`}
            />
            <button
              type="button"
              aria-controls="password"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 min-w-16 rounded-lg px-3 text-muted hover:text-foreground"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {mode === "signup" && (
            <p id="password-hint" className="mt-2 text-sm text-muted">
              At least 6 characters
            </p>
          )}
        </div>

        <div aria-live="polite" className="empty:hidden">
          {error && <p className="rounded-lg bg-danger-soft px-4 py-3 text-danger">{error}</p>}
          {message && <p className="rounded-lg bg-raised px-4 py-3 break-words">{message}</p>}
        </div>

        <button type="submit" disabled={loading} className={`${buttonClass()} w-full`}>
          {loading ? (mode === "signin" ? "Logging in…" : "Creating your account…") : mode === "signin" ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-muted">
        {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError(null);
            setMessage(null);
          }}
          className={`${buttonClass("quiet", "md")} px-1!`}
        >
          {mode === "signin" ? "Create an account" : "Log in"}
        </button>
      </p>
    </div>
  );
}

/** Say what happened and what to do next, instead of Supabase's own wording. */
function explain(error: { name: string; message: string; code?: string }) {
  if (error.name === "AuthRetryableFetchError") {
    return "Recallzy can’t reach its server right now. Check your connection, then try again in a few minutes.";
  }
  switch (error.code) {
    case "invalid_credentials":
      return "That email and password don’t match. Check both, or create an account if you’re new.";
    case "user_already_exists":
      return "There’s already an account with this email. Log in instead.";
    case "email_not_confirmed":
      return "This account isn’t confirmed yet. Open the link we emailed you, then log in.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many tries in a short time. Wait a few minutes, then try again.";
    default:
      return error.message;
  }
}

/** Only allow redirects to paths on this site. */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}
