import Link from "next/link";
import { notFound } from "next/navigation";
import AnswerTrack, { tally } from "@/components/AnswerTrack";
import { buttonClass } from "@/components/button";
import { createClient } from "@/lib/supabase/server";
import { getQuizWithQuestions } from "@/lib/quizzes";
import type { Question } from "@/lib/schemas";

export const metadata = { title: "Results · Recallzy" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ attempt?: string }>;
};

type AnswerRow = { question_id: string; user_answer: string | null; is_correct: boolean };

export default async function ResultsPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { attempt: attemptId } = await searchParams;
  if (!attemptId) notFound();

  const supabase = await createClient();
  const [data, { data: attempt }, { data: answers }] = await Promise.all([
    getQuizWithQuestions(id),
    supabase.from("attempts").select("id, score, total, mode").eq("id", attemptId).eq("quiz_id", id).maybeSingle(),
    supabase.from("answers").select("question_id, user_answer, is_correct").eq("attempt_id", attemptId).returns<AnswerRow[]>(),
  ]);
  if (!data || !attempt) notFound();

  const answerByQuestion = new Map((answers ?? []).map((a) => [a.question_id, a]));
  const reviewed = data.questions.filter((q) => answerByQuestion.has(q.id));
  const wrongCount = attempt.total - attempt.score;
  const hasFlashcards = data.questions.some((q) => q.type === "flashcard");

  // Accuracy per topic, weakest first.
  const topics = new Map<string, { right: number; total: number }>();
  for (const q of reviewed) {
    const t = topics.get(q.topic ?? "General") ?? { right: 0, total: 0 };
    t.total++;
    if (answerByQuestion.get(q.id)?.is_correct) t.right++;
    topics.set(q.topic ?? "General", t);
  }
  const topicList = [...topics.entries()].sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total);

  const numbered = reviewed.map((question, i) => ({ question, number: i + 1, answer: answerByQuestion.get(question.id)! }));
  const missed = numbered.filter((r) => !r.answer.is_correct);
  const right = numbered.filter((r) => r.answer.is_correct);

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
      <div className="min-w-0 self-start lg:sticky lg:top-28">
        <p className="break-words text-muted">
          {attempt.mode === "retry_mistakes" ? `Practice: ${data.quiz.title}` : data.quiz.title}
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.02em] sm:text-6xl">
          {attempt.score} of {attempt.total} right
        </h1>
        <div className="mt-6">
          <AnswerTrack marks={numbered.map((r) => (r.answer.is_correct ? "right" : "wrong"))} />
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {wrongCount > 0 && (
            <Link href={`/quiz/${id}?retry=${attempt.id}`} className={buttonClass()}>
              {wrongCount === 1 ? "Retry the one I missed" : `Retry the ${wrongCount} I missed`}
            </Link>
          )}
          <Link href={`/quiz/${id}`} className={buttonClass("secondary")}>
            Take it all again
          </Link>
          {hasFlashcards && (
            <Link href={`/flashcards/${id}`} className={buttonClass("secondary")}>
              Study flashcards
            </Link>
          )}
        </div>

        {topicList.length > 1 && (
          <section className="mt-10">
            <h2 className="text-xl font-semibold">By topic, weakest first</h2>
            <ul className="mt-4 space-y-4">
              {topicList.map(([topic, t]) => (
                <li key={topic}>
                  <div className="flex justify-between gap-4">
                    <span className="min-w-0 break-words">{topic}</span>
                    <span className="shrink-0 tabular-nums">
                      {t.right} of {t.total}
                    </span>
                  </div>
                  <div className="mt-2">
                    <AnswerTrack marks={tally(t.right, t.total)} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="min-w-0">
        {missed.length > 0 ? (
          <section>
            <h2 className="text-2xl font-semibold">What you missed</h2>
            <ol className="mt-2">
              {missed.map((r) => (
                <Review key={r.question.id} {...r} />
              ))}
            </ol>
          </section>
        ) : (
          <p className="text-xl leading-8">
            Nothing missed this time. Come back in a few days and take it again, because that’s when you find out what stuck.
          </p>
        )}

        {right.length > 0 && (
          <details className="group mt-8 border-t border-border pt-2" open={missed.length === 0}>
            <summary className="flex min-h-12 items-center justify-between gap-4 rounded-lg text-xl font-semibold [&::-webkit-details-marker]:hidden">
              What you got right ({right.length})
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-brand-ink transition-transform duration-150 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <ol>
              {right.map((r) => (
                <Review key={r.question.id} {...r} />
              ))}
            </ol>
          </details>
        )}
      </div>
    </div>
  );
}

function Review({ question: q, number, answer }: { question: Question; number: number; answer: AnswerRow }) {
  const whyWrong = !answer.is_correct && answer.user_answer ? q.option_explanations?.[answer.user_answer] : null;
  return (
    <li className="grid grid-cols-[1.75rem_1fr] gap-x-2 border-t border-border py-6 first:border-t-0">
      <span className="text-lg leading-7 text-muted tabular-nums">{number}</span>
      <div className="min-w-0 break-words">
        <h3 className="text-lg leading-7 font-semibold text-pretty">{q.prompt}</h3>
        {answer.is_correct ? (
          <p className="mt-3">
            <span className="marked">{q.correct_answer}</span>
          </p>
        ) : (
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt className="text-muted">You said</dt>
            <dd className="min-w-0 text-danger">{answer.user_answer || "Nothing"}</dd>
            <dt className="text-muted">Answer</dt>
            <dd className="min-w-0">
              <span className="marked">{q.correct_answer}</span>
            </dd>
          </dl>
        )}
        {whyWrong && <p className="mt-3 leading-7">{whyWrong}</p>}
        <p className="mt-3 leading-7">{q.explanation}</p>
        {q.source_hint && <p className="mt-3 text-sm text-muted">In your notes: {q.source_hint}</p>}
      </div>
    </li>
  );
}
