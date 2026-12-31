"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AnswerTrack, { type Mark } from "@/components/AnswerTrack";
import { buttonClass } from "@/components/button";
import ExplanationPanel, { CoveredPanel } from "@/components/ExplanationPanel";
import OptionButton from "@/components/OptionButton";
import { isShortAnswerCorrect } from "@/lib/grading";
import { QUESTION_TYPE_LABELS, type Question } from "@/lib/schemas";

type Answer = { questionId: string; userAnswer: string; isCorrect: boolean };
type Props = {
  quizId: string;
  title: string;
  questions: Question[];
  mode: "full" | "retry_mistakes";
};

const LETTERS = "ABCDEFGH";

export default function QuizPlayer({ quizId, title, questions, mode }: Props) {
  const router = useRouter();
  const [startedAt] = useState(() => new Date().toISOString());
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [typed, setTyped] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const question = questions[index];
  const current = answers.find((a) => a.questionId === question.id);
  const answered = Boolean(current);
  const isLast = index === questions.length - 1;
  const score = answers.filter((a) => a.isCorrect).length;

  // After answering: focus "Next" and bring the explanation into view on small screens.
  // On a new question: focus the text box, or the question itself so it gets read out.
  const firstRender = useRef(true);
  useEffect(() => {
    if (answered) {
      nextRef.current?.focus({ preventScroll: true });
      panelRef.current?.scrollIntoView({ block: "nearest" });
      return;
    }
    const isFirst = firstRender.current;
    firstRender.current = false;
    const hasKeyboard = window.matchMedia("(pointer: fine)").matches;
    if (question.type === "short" && hasKeyboard) inputRef.current?.focus({ preventScroll: true });
    else if (!isFirst) headingRef.current?.focus({ preventScroll: true });
    if (!isFirst) window.scrollTo({ top: 0 });
  }, [answered, question]);

  // Answers are only saved at the end, so warn before the tab closes halfway.
  const unsaved = answers.length > 0 && !saving;
  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  function answer(userAnswer: string, isCorrect: boolean) {
    if (answered) return;
    setAnswers((prev) => [...prev, { questionId: question.id, userAnswer, isCorrect }]);
  }

  function markCorrect() {
    setAnswers((prev) => prev.map((a) => (a.questionId === question.id ? { ...a, isCorrect: true } : a)));
  }

  async function next() {
    if (!isLast) {
      setIndex((i) => i + 1);
      setTyped("");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId, mode, startedAt, answers }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      router.push(`/quiz/${quizId}/results?attempt=${data.attemptId}`);
    } catch (err) {
      console.error(err);
      setError("Your results didn’t save. Your answers are still here, so check your connection and save again.");
      setSaving(false);
    }
  }

  // Keyboard shortcuts: 1–4 / A–D pick an option.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (answered || question.type === "short" || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toUpperCase();
      const i = /^[1-9]$/.test(key) ? Number(key) - 1 : LETTERS.indexOf(key);
      const option = question.options[i];
      if (i >= 0 && option !== undefined) {
        setAnswers((prev) => [
          ...prev,
          { questionId: question.id, userAnswer: option, isCorrect: option === question.correct_answer },
        ]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, question]);

  function optionState(option: string) {
    if (!answered) return "idle" as const;
    if (option === question.correct_answer) return "correct" as const;
    if (option === current?.userAnswer) return "wrong" as const;
    return "dimmed" as const;
  }

  const marks: Mark[] = questions.map((q, i) => {
    const given = answers.find((a) => a.questionId === q.id);
    if (given) return given.isCorrect ? "right" : "wrong";
    return i === index ? "current" : "todo";
  });

  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
      <div>
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <p className="min-w-0 truncate text-muted">{mode === "retry_mistakes" ? `Practice: ${title}` : title}</p>
          <p className="shrink-0 tabular-nums">
            {index + 1} of {questions.length}
            <span className="sr-only">
              , {score} right so far
            </span>
          </p>
        </div>
        <AnswerTrack marks={marks} />
      </div>

      <div className="mt-8 grid items-start gap-6 sm:mt-12 lg:grid-cols-2 lg:gap-12">
        <div key={question.id} className="next-in min-w-0">
          <p className="text-sm break-words text-muted">
            {QUESTION_TYPE_LABELS[question.type]}
            {question.topic && ` on ${question.topic}`}
          </p>
          <h1 ref={headingRef} tabIndex={-1} className="mt-2 text-xl leading-8 font-semibold text-pretty break-words outline-none sm:text-2xl">
            {question.prompt}
          </h1>

          <div className="mt-6">
            {question.type === "short" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (typed.trim()) answer(typed.trim(), isShortAnswerCorrect(typed, question.accepted_answers));
                }}
              >
                <label htmlFor="short-answer" className="font-semibold">
                  Your answer
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="short-answer"
                    ref={inputRef}
                    value={answered ? (current?.userAnswer ?? "") : typed}
                    onChange={(e) => setTyped(e.target.value)}
                    readOnly={answered}
                    maxLength={2000}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className={`min-h-12 min-w-0 flex-1 rounded-lg border px-3 ${
                      !answered
                        ? "border-control bg-surface hover:border-foreground"
                        : current?.isCorrect
                          ? "border-success bg-success-soft"
                          : "border-danger bg-danger-soft"
                    }`}
                  />
                  {!answered && (
                    <button type="submit" disabled={!typed.trim()} className={buttonClass()}>
                      Check
                    </button>
                  )}
                </div>
                {!answered && <p className="mt-3 text-sm text-muted">Small typos and capitals don’t matter</p>}
              </form>
            ) : (
              <div className="space-y-2">
                {question.options.map((option, i) => (
                  <OptionButton
                    key={option}
                    label={LETTERS[i]}
                    text={option}
                    state={optionState(option)}
                    disabled={answered}
                    onClick={() => answer(option, option === question.correct_answer)}
                  />
                ))}
                {!answered && (
                  <p className="hidden pt-2 text-sm text-muted pointer-fine:block">
                    Or press {question.options.length > 2 ? `A to ${LETTERS[question.options.length - 1]}` : "A or B"} on your keyboard
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div ref={panelRef} className="min-w-0 scroll-mt-20 scroll-mb-24">
          {answered && current ? (
            <>
              <ExplanationPanel
                key={question.id}
                correct={current.isCorrect}
                correctAnswer={question.correct_answer}
                explanation={question.explanation}
                userAnswer={current.userAnswer}
                whyWrong={question.option_explanations?.[current.userAnswer] ?? null}
                sourceHint={question.source_hint}
              />
              {question.type === "short" && !current.isCorrect && (
                <button type="button" onClick={markCorrect} className={`${buttonClass("quiet", "md")} mt-2 text-left!`}>
                  I meant the same thing, count it as right
                </button>
              )}
              {error && (
                <p role="alert" className="mt-4 rounded-lg bg-raised px-4 py-3">
                  {error}
                </p>
              )}
              <div className="sticky bottom-0 z-10 -mx-5 mt-2 bg-background px-5 py-4 sm:mx-0 sm:px-0 lg:static">
                <button ref={nextRef} type="button" onClick={next} disabled={saving} className={`${buttonClass()} w-full sm:w-auto`}>
                  {saving ? "Saving your results…" : error ? "Save again" : isLast ? "See my results" : "Next question"}
                </button>
              </div>
            </>
          ) : (
            <CoveredPanel>Answer first. Then the film comes off and shows you why.</CoveredPanel>
          )}
        </div>
      </div>
    </div>
  );
}
