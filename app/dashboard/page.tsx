import Link from "next/link";
import { redirect } from "next/navigation";
import AnswerTrack, { tally } from "@/components/AnswerTrack";
import { buttonClass } from "@/components/button";
import DeleteQuizButton from "@/components/DeleteQuizButton";
import Notice from "@/components/Notice";
import { getDashboard, type QuizSummary } from "@/lib/dashboard";
import { dailyLimit, remainingToday } from "@/lib/limits";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata = { title: "My quizzes | Recallzy" };

const FIRST = 20;
const number = new Intl.NumberFormat("en");
const date = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });
const plural = (n: number, word: string) => `${number.format(n)} ${word}${n === 1 ? "" : "s"}`;

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ all?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const [{ quizzes, weakTopics, stats }, remaining, { all }] = await Promise.all([
    getDashboard(),
    remainingToday(user.id),
    searchParams,
  ]);
  const left = `${remaining} of ${dailyLimit()} free quizzes left today`;

  if (quizzes.length === 0) {
    return (
      <Notice title="No quizzes yet" text="Add your notes, slides or a photo of the page, and Recallzy writes the questions. It takes about a minute.">
        <Link href="/new" className={buttonClass()}>
          Make my first quiz
        </Link>
        <p className="self-center text-muted">{left}</p>
      </Notice>
    );
  }

  const shown = all ? quizzes : quizzes.slice(0, FIRST);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <h1 className="text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">My quizzes</h1>
      <p className="mt-3 text-muted">
        {stats.accuracy === null
          ? `${number.format(stats.quizzes)} ${stats.quizzes === 1 ? "quiz" : "quizzes"}, none taken yet. ${left}.`
          : `${plural(stats.answered, "question")} answered, ${stats.accuracy}% right. ${left}.`}
      </p>

      <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_20rem] lg:gap-16">
        {weakTopics.length > 0 && (
          <section className="min-w-0 self-start rounded-lg bg-surface p-5 sm:p-6 lg:order-2">
            <h2 className="text-xl font-semibold">Weakest topics</h2>
            <ul className="mt-3 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-1">
              {weakTopics.map((t) => (
                <li key={t.topic} className="border-t border-border first:border-t-0 sm:max-lg:nth-2:border-t-0">
                  <Link href={`/quiz/${t.quizId}?topic=${encodeURIComponent(t.topic)}`} className="group block rounded-lg py-3">
                    <span className="flex justify-between gap-4">
                      <span className="min-w-0 truncate font-semibold text-brand-ink group-hover:underline group-hover:underline-offset-4">
                        <span className="sr-only">Practice </span>
                        {t.topic}
                      </span>
                      <span className="shrink-0 tabular-nums">
                        {number.format(t.right)} of {number.format(t.total)}
                      </span>
                    </span>
                    <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-sm bg-border">
                      <span className="block h-full bg-success" style={{ width: `${t.pct}%` }} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-label="All quizzes" className={`min-w-0 ${weakTopics.length > 0 ? "" : "lg:col-span-2"}`}>
          <ul>
            {shown.map((q) => (
              <QuizRow key={q.id} quiz={q} />
            ))}
          </ul>
          {shown.length < quizzes.length && (
            <Link href="/dashboard?all=1" scroll={false} className={`${buttonClass("secondary")} mt-6`}>
              Show all {number.format(quizzes.length)} quizzes
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}

function QuizRow({ quiz }: { quiz: QuizSummary }) {
  const missed = quiz.last ? quiz.last.total - quiz.last.score : 0;
  const cardsOnly = quiz.questionCount === 0;

  // One obvious next step; everything else is a quiet link.
  const next = cardsOnly
    ? { href: `/flashcards/${quiz.id}`, label: "Study" }
    : missed > 0
      ? { href: `/quiz/${quiz.id}?retry=${quiz.lastAttemptId}`, label: `Retry ${missed} missed` }
      : { href: `/quiz/${quiz.id}`, label: quiz.last ? "Take again" : "Start" };

  const contents = [
    quiz.questionCount > 0 && plural(quiz.questionCount, "question"),
    quiz.flashcardCount > 0 && plural(quiz.flashcardCount, "flashcard"),
  ].filter(Boolean);
  const link = "inline-flex min-h-11 items-center text-brand-ink underline-offset-4 hover:underline";

  return (
    <li className="border-t border-border py-6 [contain-intrinsic-size:auto_9rem] [content-visibility:auto] first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 sm:flex-nowrap">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="line-clamp-2 text-xl leading-7 font-semibold break-words">{quiz.title}</h2>
          <p className="mt-1 text-muted">
            {contents.join(" and ") || "Empty"}, made {date.format(new Date(quiz.createdAt))}
          </p>
        </div>
        {contents.length > 0 && (
          <Link
            href={next.href}
            aria-label={`${next.label}: ${quiz.title}`}
            className={`${buttonClass(missed > 0 || !quiz.last ? "primary" : "secondary", "md")} shrink-0`}
          >
            {next.label}
          </Link>
        )}
      </div>

      {quiz.last && (
        <div className="mt-3 max-w-md">
          <AnswerTrack marks={tally(quiz.last.score, quiz.last.total)} />
          <p className="mt-2">
            Last round {quiz.last.score} of {quiz.last.total}
            {quiz.bestPct !== null && <span className="text-muted">, best full round {quiz.bestPct}%</span>}
          </p>
        </div>
      )}

      <div className="mt-1 flex flex-wrap items-center gap-x-5">
        {missed > 0 && (
          <Link href={`/quiz/${quiz.id}`} className={link}>
            Take it all again
          </Link>
        )}
        {quiz.lastAttemptId && (
          <Link href={`/quiz/${quiz.id}/results?attempt=${quiz.lastAttemptId}`} className={link}>
            See results
          </Link>
        )}
        {quiz.flashcardCount > 0 && !cardsOnly && (
          <Link href={`/flashcards/${quiz.id}`} className={link}>
            Flashcards
          </Link>
        )}
        <DeleteQuizButton quizId={quiz.id} title={quiz.title} />
      </div>
    </li>
  );
}
