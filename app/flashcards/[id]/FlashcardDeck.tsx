"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import AnswerTrack, { type Mark } from "@/components/AnswerTrack";
import { buttonClass } from "@/components/button";
import FlashCard from "@/components/FlashCard";
import Notice from "@/components/Notice";
import { ResultIcon } from "@/components/OptionButton";
import type { Question } from "@/lib/schemas";

type Props = { quizId: string; title: string; cards: Question[]; hasQuiz: boolean };

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function FlashcardDeck({ quizId, title, cards, hasQuiz }: Props) {
  // Cards marked "Still learning" go back to the end of the queue until you know them.
  const [queue, setQueue] = useState<Question[]>(cards);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [lifted, setLifted] = useState(false);
  const [reviews, setReviews] = useState(0);

  const cardRef = useRef<HTMLButtonElement>(null);

  const card = queue[0];
  const done = !card;

  function grade(knewIt: boolean) {
    if (!card) return;
    setReviews((n) => n + 1);
    setLifted(false);
    if (knewIt) {
      setKnown((prev) => new Set(prev).add(card.id));
      setQueue((q) => q.slice(1));
    } else {
      setQueue((q) => [...q.slice(1), card]);
    }
  }

  // Grading removes the button that had focus, so hand focus to the new card.
  useEffect(() => {
    if (reviews > 0) cardRef.current?.focus({ preventScroll: true });
  }, [reviews]);

  function restart(shuffled: boolean) {
    setQueue(shuffled ? shuffle(cards) : cards);
    setKnown(new Set());
    setLifted(false);
    setReviews(0);
  }

  // Keyboard: Space lifts the film, → / K = knew it, ← / L = still learning.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (done || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === " ") {
        // A focused button or link handles Space itself.
        if ((e.target as HTMLElement).closest("button, a")) return;
        e.preventDefault();
        setLifted((l) => !l);
      } else if (lifted && (e.key === "ArrowRight" || e.key.toLowerCase() === "k")) grade(true);
      else if (lifted && (e.key === "ArrowLeft" || e.key.toLowerCase() === "l")) grade(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (done) {
    return (
      <Notice
        title={cards.length === 1 ? "You know this card" : `You know all ${cards.length} cards`}
        text={
          reviews === cards.length
            ? "Every one on the first look. Try again tomorrow and see what’s still there."
            : `It took ${reviews} looks. Try again tomorrow and see what’s still there.`
        }
      >
        <button type="button" onClick={() => restart(true)} className={buttonClass()}>
          Go again, shuffled
        </button>
        {hasQuiz && (
          <Link href={`/quiz/${quizId}`} className={buttonClass("secondary")}>
            Take the quiz
          </Link>
        )}
        <Link href="/dashboard" className={buttonClass("secondary")}>
          My quizzes
        </Link>
      </Notice>
    );
  }

  const marks: Mark[] = cards.map((_, i) => (i < known.size ? "right" : "todo"));

  return (
    <div className="mx-auto max-w-2xl px-5 py-6 sm:px-8 sm:py-10">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h1 className="min-w-0 truncate text-muted">
          <span className="sr-only">Flashcards: </span>
          {title}
        </h1>
        <p className="shrink-0 tabular-nums">
          {known.size} of {cards.length} known
        </p>
      </div>
      <AnswerTrack marks={marks} />

      <div className="mt-8">
        <FlashCard
          key={`${card.id}-${reviews}`}
          ref={cardRef}
          front={card.prompt}
          back={card.correct_answer}
          explanation={card.explanation}
          lifted={lifted}
          behind={Math.min(queue.length - 1, 2)}
          onToggle={() => setLifted((l) => !l)}
        />
      </div>

      <div className="sticky bottom-0 -mx-5 mt-4 bg-background px-5 py-4 sm:mx-0 sm:px-0">
        <div className="grid min-h-12 grid-cols-2 gap-3">
          {lifted ? (
            <>
              <button type="button" onClick={() => grade(false)} className={`${buttonClass("secondary")} gap-2 px-3!`}>
                <span className="text-danger">
                  <ResultIcon correct={false} />
                </span>
                Still learning
              </button>
              <button type="button" onClick={() => grade(true)} className={`${buttonClass("secondary")} gap-2 px-3!`}>
                <span className="text-success">
                  <ResultIcon correct />
                </span>
                Knew it
              </button>
            </>
          ) : (
            <p className="col-span-2 self-center text-center text-muted">Say the answer to yourself, then lift the film.</p>
          )}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
        <button type="button" onClick={() => restart(true)} className={`${buttonClass("quiet", "md")} px-0!`}>
          Shuffle and start over
        </button>
        <p className="hidden text-sm text-muted pointer-fine:block">
          {lifted ? "← still learning, → knew it" : "Space lifts the film"}
        </p>
      </div>
    </div>
  );
}
