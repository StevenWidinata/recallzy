"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const LINK = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";

/** Two-step delete: first click asks, second click deletes. */
export default function DeleteQuizButton({ quizId, title }: { quizId: string; title: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "confirming" | "deleting" | "failed">("idle");
  const keepRef = useRef<HTMLButtonElement>(null);

  // Land on the harmless choice.
  useEffect(() => {
    if (state === "confirming") keepRef.current?.focus();
  }, [state]);

  async function remove() {
    setState("deleting");
    const { createClient } = await import("@/lib/supabase/client");
    const { error } = await createClient().from("quizzes").delete().eq("id", quizId);
    if (error) setState("failed");
    else router.refresh();
  }

  if (state === "idle" || state === "failed") {
    return (
      <>
        <button type="button" aria-label={`Delete ${title}`} onClick={() => setState("confirming")} className={`${LINK} text-muted hover:text-foreground`}>
          Delete
        </button>
        {state === "failed" && (
          <span role="alert" className="basis-full">
            It wasn’t deleted. Check your connection and try again.
          </span>
        )}
      </>
    );
  }

  return (
    <span className="flex flex-wrap items-center gap-x-4">
      <span>Delete this quiz and its results for good?</span>
      <button type="button" onClick={remove} disabled={state === "deleting"} className={`${LINK} font-semibold`}>
        {state === "deleting" ? "Deleting…" : "Delete it"}
      </button>
      <button ref={keepRef} type="button" onClick={() => setState("idle")} disabled={state === "deleting"} className={`${LINK} font-semibold text-brand-ink`}>
        Keep it
      </button>
    </span>
  );
}
