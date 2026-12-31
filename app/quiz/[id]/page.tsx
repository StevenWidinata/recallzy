import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { buttonClass } from "@/components/button";
import Notice from "@/components/Notice";
import { getQuizWithQuestions, getWrongQuestionIds } from "@/lib/quizzes";
import QuizPlayer from "./QuizPlayer";

export const metadata = { title: "Quiz · Recallzy" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ retry?: string }>;
};

export default async function QuizPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { retry } = await searchParams;

  const data = await getQuizWithQuestions(id);
  if (!data) notFound();

  // Flashcards have their own study mode; the quiz uses the other question types.
  let questions = data.questions.filter((q) => q.type !== "flashcard");
  if (questions.length === 0 && data.questions.length > 0) redirect(`/flashcards/${id}`);

  if (questions.length === 0) {
    return (
      <Notice title="This quiz has no questions" text="Something went wrong when it was made. Make a new one from the same notes.">
        <Link href="/new" className={buttonClass()}>
          New quiz
        </Link>
      </Notice>
    );
  }

  if (retry) {
    const wrong = new Set(await getWrongQuestionIds(retry));
    questions = questions.filter((q) => wrong.has(q.id));
    if (questions.length === 0) {
      return (
        <Notice title="Nothing left to retry" text="You got every question right in that round.">
          <Link href={`/quiz/${id}`} className={buttonClass()}>
            Take the whole quiz again
          </Link>
          <Link href="/dashboard" className={buttonClass("secondary")}>
            My quizzes
          </Link>
        </Notice>
      );
    }
  }

  return (
    <QuizPlayer
      key={retry ?? "full"}
      quizId={id}
      title={data.quiz.title}
      questions={questions}
      mode={retry ? "retry_mistakes" : "full"}
    />
  );
}
