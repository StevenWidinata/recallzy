"use client";

import { useState, useSyncExternalStore } from "react";
import { buttonClass } from "@/components/button";
import { getOwnKey, setOwnKey } from "@/lib/own-key";

// Re-render when the saved key changes (in this tab or another).
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function saveKey(key: string | null) {
  setOwnKey(key);
  listeners.forEach((cb) => cb());
}

export default function OwnKeyForm() {
  const savedKey = useSyncExternalStore(subscribe, getOwnKey, () => null);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [checking, setChecking] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const key = input.trim();
    if (!key) return setStatus({ kind: "error", text: "Paste a key first." });
    setChecking(true);
    setStatus(null);
    try {
      const res = await fetch("/api/check-key", { method: "POST", headers: { "x-gemini-key": key } });
      const data = await res.json();
      if (!data.ok) {
        setStatus({ kind: "error", text: data.error ?? "This key doesn’t work. Copy it again from Google AI Studio." });
        return;
      }
      saveKey(key);
      setInput("");
      setStatus({ kind: "ok", text: "Key saved. You can make as many quizzes as Google allows." });
    } catch {
      setStatus({ kind: "error", text: "The key couldn’t be checked. Look at your connection and try again." });
    } finally {
      setChecking(false);
    }
  }

  if (savedKey) {
    return (
      <div className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg bg-raised px-4 py-3">
          <p className="min-w-0">
            <span className="font-semibold">Your key is in use</span>
            <span className="block truncate text-muted tabular-nums">
              Starts with {savedKey.slice(0, 6)}, ends with {savedKey.slice(-4)}
            </span>
          </p>
          <button
            type="button"
            onClick={() => {
              saveKey(null);
              setStatus({ kind: "ok", text: "Key removed from this browser." });
            }}
            className={buttonClass("secondary", "md")}
          >
            Remove key
          </button>
        </div>
        {status && (
          <p role="status" className="mt-3">
            {status.text}
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="mt-4">
      <label htmlFor="gemini-key" className="font-semibold">
        Gemini API key
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="gemini-key"
          name="gemini-key"
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-describedby="gemini-key-status"
          className="min-h-12 min-w-0 flex-1 rounded-lg border border-control bg-surface px-3 transition-colors hover:border-foreground"
        />
        <button type="submit" disabled={checking} className={buttonClass()}>
          {checking ? "Checking…" : "Save key"}
        </button>
      </div>
      <p id="gemini-key-status" role="status" className="mt-3 empty:hidden">
        {status?.text}
      </p>
    </form>
  );
}
