import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { dailyLimit, remainingToday } from "@/lib/limits";
import { buttonClass } from "@/components/button";
import OwnKeyForm from "./OwnKeyForm";

export const metadata = { title: "Settings · Recallzy" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/settings");
  const remaining = await remainingToday(user.id);
  const limit = dailyLimit();

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <h1 className="text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">Settings</h1>

      <div className="mt-6">
        <Section title="Free quizzes">
          <p className="text-xl font-semibold tabular-nums">
            {remaining} of {limit} left today
          </p>
          <p className="mt-2 text-muted">
            You get {limit} new quizzes a day. Taking a quiz again, retrying mistakes and studying flashcards never count.
          </p>
        </Section>

        <Section title="Your own Gemini key">
          <p className="text-muted">
            With your own free key from Google, the daily limit is gone. The key is kept in this browser, not in your account. It’s
            only sent along when you make a quiz.
          </p>
          <OwnKeyForm />
          <details className="group mt-4">
            <summary className="inline-flex min-h-11 items-center gap-2 rounded-lg text-brand-ink underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
              How to get a free key
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 transition-transform duration-150 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <ol className="mt-1 list-decimal space-y-2 pl-5 leading-7">
              <li>
                Open{" "}
                <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-brand-ink underline underline-offset-4">
                  Google AI Studio
                </a>{" "}
                and sign in with your Google account.
              </li>
              <li>Press “Create API key”.</li>
              <li>Copy the key, paste it above and save it.</li>
            </ol>
            <p className="mt-3 leading-7 text-muted">
              Google’s free tier has its own daily limits, and Google may use what you send on it to improve its models.
            </p>
          </details>
        </Section>

        <Section title="Account">
          <p className="break-words">{user.email}</p>
          <form action="/auth/signout" method="post" className="mt-4">
            <button className={buttonClass("secondary", "md")}>Log out</button>
          </form>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-border py-8 first:border-t-0 md:grid-cols-[16rem_1fr] md:gap-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="max-w-xl min-w-0">{children}</div>
    </section>
  );
}
