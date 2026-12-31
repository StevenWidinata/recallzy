import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/button";
import Notice from "@/components/Notice";
import { getQuizWithQuestions } from "@/lib/quizzes";
import FlashcardDeck from "./FlashcardDeck";

export const metadata = { title: "Flashcards · Recallzy" };

export default async function FlashcardsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getQuizWithQuestions(id);
  if (!data) notFound();

  const cards = data.questions.filter((q) => q.type === "flashcard");
  const hasQuiz = data.questions.some((q) => q.type !== "flashcard");

  if (cards.length === 0) {
    return (
      <Notice title="No flashcards in this quiz" text="Pick “Flashcards” as a question type when you make a quiz, and they show up here.">
        <Link href={`/quiz/${id}`} className={buttonClass()}>
          Take the quiz instead
        </Link>
      </Notice>
    );
  }

  return <FlashcardDeck quizId={id} title={data.quiz.title} cards={cards} hasQuiz={hasQuiz} />;
}
