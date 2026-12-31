import type { Metadata } from "next";
import Link from "next/link";
import AnswerTrack, { tally } from "@/components/AnswerTrack";
import { buttonClass } from "@/components/button";
import CoverSheet from "@/components/landing/CoverSheet";
import CoveredAnswer from "@/components/landing/CoveredAnswer";
import TryQuestion from "@/components/landing/TryQuestion";
import { dailyLimit } from "@/lib/limits";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const asks = [
  {
    type: "Multiple choice",
    question: "When is forgetting fastest?",
    answer: "In the first hours. Each wrong option gets its own reason.",
  },
  {
    type: "True or false",
    question: "Working memory holds about twelve things at once.",
    answer: "False. It holds about four.",
  },
  {
    type: "Short answer",
    question: "Who measured his own forgetting in 1885? You type “Ebbinghous”.",
    answer: "Counted as right. It’s Ebbinghaus, and a small typo doesn’t cost you the point.",
  },
  {
    type: "Flashcards",
    question: "What beats reading the page again?",
    answer: "Testing yourself. Cards you don’t know yet come back until you do.",
  },
];

const topics = [
  { name: "Parts of the brain", right: 1, total: 3 },
  { name: "Forgetting", right: 2, total: 3 },
  { name: "Working memory", right: 4, total: 4 },
];

export default function Home() {
  const limit = dailyLimit();
  const facts = [
    {
      title: "What you can add",
      text: "PDFs, photos or screenshots of notes, Word and PowerPoint files, or pasted text. Up to 5 files per quiz, 10 MB each.",
    },
    { title: "Language", text: "Questions and explanations come out in the language your notes are in." },
    {
      title: "Cost",
      text: `Free, with ${limit} new quizzes a day. Retaking quizzes and studying flashcards doesn’t count. Add your own free Gemini key to lift the limit.`,
    },
    {
      title: "How far to trust it",
      text: "Questions come from your material, but AI can still get things wrong. Answers point back to where they came from, so you can check.",
    },
    {
      title: "Privacy",
      text: "Only you can see your files and quizzes. Google Gemini reads what you upload and, on its free tier, may use it to improve its models, so leave out anything private.",
    },
  ];

  return (
    <>
      <section className="overflow-clip">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-16 sm:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_1.05fr] lg:gap-20 lg:py-12">
          <div>
            <h1 className="text-[2.5rem] leading-[1.06] font-semibold tracking-[-0.02em] sm:text-6xl">
              <span className="block">Cover your notes.</span> See what you still know.
            </h1>
            <p className="mt-5 max-w-lg text-xl leading-8 text-muted">
              Recallzy turns your PDFs, slides and photos of notes into a quiz and explains every answer, including why yours was
              wrong.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/new" className={buttonClass()}>
                Make a quiz from my notes
              </Link>
              <a href="#try" className={buttonClass("secondary")}>
                Try one question
              </a>
            </div>
          </div>
          <CoverSheet />
        </div>
      </section>

      <section id="try" className="border-y border-border bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <h2 className="text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">The same notes, as a question</h2>
          <div className="mt-8">
            <TryQuestion />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">Four ways to be asked</h2>
          <p className="mt-4 text-lg leading-7 text-muted">Mix them however you like, from 5 to 30 questions, easy to hard.</p>
        </div>
        <ul>
          {asks.map((a) => (
            <li key={a.type} className="grid gap-3 border-t border-border py-6 first:border-t-0 first:pt-0 sm:grid-cols-2 sm:gap-8">
              <div>
                <h3 className="text-sm text-muted">{a.type}</h3>
                <p className="mt-1 text-lg leading-7">{a.question}</p>
              </div>
              <CoveredAnswer>{a.answer}</CoveredAnswer>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">Next round, only what you missed</h2>
            <p className="mt-4 max-w-md text-lg leading-7 text-muted">
              Recallzy sorts your answers by topic and puts the weakest one first. Retry just those questions, as often as you
              need.
            </p>
          </div>
          <figure>
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-xl font-semibold">7 of 10 right</p>
              <p className="text-muted">3 to retry</p>
            </div>
            <ul className="mt-5 space-y-5">
              {topics.map((t) => (
                <li key={t.name}>
                  <div className="flex justify-between gap-4">
                    <span>{t.name}</span>
                    <span className="tabular-nums">
                      {t.right} of {t.total}
                    </span>
                  </div>
                  <div className="mt-2">
                    <AnswerTrack marks={tally(t.right, t.total)} />
                  </div>
                </li>
              ))}
            </ul>
            <figcaption className="mt-5 text-sm text-muted">Example result</figcaption>
          </figure>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">Before you upload</h2>
          <Link href="/new" className={`${buttonClass()} mt-6`}>
            Make a quiz from my notes
          </Link>
        </div>
        <dl>
          {facts.map((f) => (
            <div key={f.title} className="grid gap-1 border-t border-border py-5 first:border-t-0 first:pt-0 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="font-semibold">{f.title}</dt>
              <dd className="leading-7 text-muted">{f.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
