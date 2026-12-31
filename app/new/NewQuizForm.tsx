"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { buttonClass } from "@/components/button";
import UploadDropzone from "@/components/UploadDropzone";
import { extensionOf } from "@/lib/files";
import { getOwnKey } from "@/lib/own-key";
import {
  DIFFICULTIES,
  MAX_TEXT_CHARS,
  MAX_TOTAL_BYTES,
  QUESTION_COUNTS,
  QUESTION_TYPE_LABELS,
  QUESTION_TYPES,
  type Difficulty,
  type QuestionType,
} from "@/lib/schemas";

type Props = { userId: string; remaining: number; limit: number };

const noopSubscribe = () => () => {};

export default function NewQuizForm({ userId, remaining, limit }: Props) {
  const router = useRouter();
  const ownKey = useSyncExternalStore(noopSubscribe, getOwnKey, () => null);

  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState("");
  const [types, setTypes] = useState<QuestionType[]>(["mcq", "true_false"]);
  const [count, setCount] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<Difficulty>("mixed");
  const [stage, setStage] = useState<"idle" | "uploading" | "generating">("idle");
  const [uploadedCount, setUploadedCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  const busy = stage !== "idle";
  const outOfQuota = !ownKey && remaining <= 0;

  // Leaving the page would lose the chosen files or the quiz being written.
  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: "nearest" });
  }, [error]);

  function toggleType(type: QuestionType) {
    setTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (files.length === 0 && !text.trim()) return setError("Add at least one file or paste some text.");
    if (files.reduce((sum, f) => sum + f.size, 0) > MAX_TOTAL_BYTES) {
      return setError("These files are over 15 MB together. Remove one, or split them over two quizzes.");
    }
    if (types.length === 0) return setError("Pick at least one question type.");

    const abort = new AbortController();
    abortRef.current = abort;

    try {
      // 1. Upload files straight to Supabase Storage (avoids server upload size limits).
      setStage("uploading");
      setUploadedCount(0);
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const uploaded = [];
      for (const file of files) {
        const path = `${userId}/${crypto.randomUUID()}.${extensionOf(file.name)}`;
        const { error: uploadError } = await supabase.storage
          .from("materials")
          .upload(path, file, { contentType: file.type || undefined });
        if (abort.signal.aborted) return;
        if (uploadError) throw new Error(`“${file.name}” didn’t upload. Check your connection and try again.`);
        uploaded.push({ path, name: file.name, mime: file.type });
        setUploadedCount(uploaded.length);
      }

      // 2. Ask the server to generate the quiz.
      setStage("generating");
      const res = await fetch("/api/generate", {
        method: "POST",
        signal: abort.signal,
        headers: { "Content-Type": "application/json", ...(ownKey ? { "x-gemini-key": ownKey } : {}) },
        body: JSON.stringify({ files: uploaded, text, settings: { types, count, difficulty } }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "The quiz didn’t get made. Your material is still here, so try again.");

      router.push(`/quiz/${data.quizId}`);
    } catch (err) {
      if (abort.signal.aborted) return;
      // fetch() throws a TypeError when the connection drops.
      const offline = err instanceof TypeError || !(err instanceof Error);
      setError(offline ? "The connection dropped. Your material is still here, so try again." : err.message);
      setStage("idle");
    }
  }

  function stop() {
    abortRef.current?.abort();
    setStage("idle");
  }

  if (stage !== "idle") {
    return <Waiting stage={stage} uploaded={uploadedCount} files={files.length} count={count} onStop={stop} />;
  }

  const allowance = ownKey ? (
    "You’re using your own Gemini key, so there’s no daily limit."
  ) : outOfQuota ? (
    <>
      You’ve used all {limit} free quizzes for today. Come back tomorrow, or{" "}
      <Link href="/settings" className="text-brand-ink underline underline-offset-4">
        add your own free key
      </Link>{" "}
      to keep going.
    </>
  ) : (
    `${remaining} of ${limit} free quizzes left today`
  );

  return (
    <form onSubmit={handleSubmit} className="mt-8 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <div className="min-w-0">
        <UploadDropzone files={files} onChange={setFiles} onError={setError} />
        <label className="mt-6 block">
          <span className="font-semibold">Or paste your notes</span>
          <textarea
            name="notes"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={MAX_TEXT_CHARS}
            rows={6}
            className="mt-2 block max-h-96 w-full rounded-lg border border-control bg-surface px-3 py-3 leading-7 transition-colors [field-sizing:content] hover:border-foreground max-sm:min-h-32 sm:min-h-44"
          />
        </label>
      </div>

      <div className="min-w-0 space-y-8">
        <fieldset>
          <legend className="font-semibold">Question types</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {QUESTION_TYPES.map((type) => (
              <Choice key={type} kind="checkbox" name="types" checked={types.includes(type)} onChange={() => toggleType(type)}>
                {QUESTION_TYPE_LABELS[type]}
              </Choice>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold">How many questions</legend>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {QUESTION_COUNTS.map((n) => (
              <Choice key={n} kind="radio" name="count" checked={count === n} onChange={() => setCount(n)}>
                {n}
              </Choice>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold">Difficulty</legend>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {DIFFICULTIES.map((d) => (
              <Choice key={d} kind="radio" name="difficulty" checked={difficulty === d} onChange={() => setDifficulty(d)}>
                {d[0].toUpperCase() + d.slice(1)}
              </Choice>
            ))}
          </div>
        </fieldset>

        <div>
          {error && (
            <p ref={errorRef} role="alert" className="mb-4 scroll-mb-24 rounded-lg bg-raised px-4 py-3 break-words">
              {error}
            </p>
          )}
          <button type="submit" disabled={outOfQuota} className={`${buttonClass()} w-full`}>
            Make a quiz with {count} questions
          </button>
          <p className="mt-3 text-muted">{allowance}</p>
          <p className="mt-4 text-sm leading-6 text-muted">
            Google Gemini reads what you add here. On its free tier, Google may use it to improve its models, so leave out
            anything private.
          </p>
        </div>
      </div>
    </form>
  );
}

/** A native checkbox or radio that looks like a button. The mark in front shows the state without colour. */
function Choice({
  kind,
  name,
  checked,
  onChange,
  children,
}: {
  kind: "checkbox" | "radio";
  name: string;
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex min-h-12 items-center rounded-lg border px-3 transition-[background-color,border-color] duration-150 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-ink ${
        kind === "checkbox" ? "gap-2" : "justify-center"
      } ${checked ? "border-brand-ink bg-brand-soft font-semibold shadow-[inset_0_0_0_1px_var(--brand-ink)]" : "border-control bg-surface hover:border-foreground"}`}
    >
      <input type={kind} name={name} checked={checked} onChange={onChange} className="sr-only" />
      {kind === "checkbox" && (
        <span
          aria-hidden="true"
          className={`grid h-5 w-5 shrink-0 place-items-center rounded-sm border ${checked ? "border-brand bg-brand text-on-brand" : "border-control"}`}
        >
          {checked && (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          )}
        </span>
      )}
      <span className="min-w-0">{children}</span>
    </label>
  );
}

const BAR_WIDTHS = ["w-4/5", "w-3/5", "w-11/12", "w-2/3", "w-3/4", "w-1/2", "w-5/6"];

/** Only shows steps that really happen: files going up, then one long request to the AI. */
function Waiting({
  stage,
  uploaded,
  files,
  count,
  onStop,
}: {
  stage: "uploading" | "generating";
  uploaded: number;
  files: number;
  count: number;
  onStop: () => void;
}) {
  const [seconds, setSeconds] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
    const started = Date.now();
    const id = setInterval(() => setSeconds(Math.round((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const slow = seconds > 60;
  return (
    <div className="mt-8 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none" aria-live="polite">
          {stage === "uploading"
            ? files === 1
              ? "Uploading your file…"
              : `Uploading file ${Math.min(uploaded + 1, files)} of ${files}…`
            : `Reading your material and writing ${count} questions…`}
        </h2>
        <p className="mt-3 max-w-md text-lg leading-7 text-muted">
          {slow
            ? "This one is slow. If an AI model is busy, Recallzy moves on to the next one by itself, so give it up to two minutes."
            : "Usually 15 to 60 seconds. Keep this page open, and the quiz starts by itself."}
        </p>
        <p className="mt-6 tabular-nums" aria-hidden="true">
          {seconds} {seconds === 1 ? "second" : "seconds"} so far
        </p>
        <button type="button" onClick={onStop} className={`${buttonClass("secondary", "md")} mt-6`}>
          Stop and go back
        </button>
        {stage === "generating" && (
          <p className="mt-3 text-sm text-muted">If the quiz still finishes after you stop, it shows up in My quizzes.</p>
        )}
      </div>
      <div aria-hidden="true" className="next-in grid gap-x-8 gap-y-3 rounded-lg bg-film p-6 sm:grid-cols-2 sm:p-8">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={`h-5 rounded-[3px] bg-film-hidden ${BAR_WIDTHS[i % BAR_WIDTHS.length]}`} />
        ))}
      </div>
    </div>
  );
}
