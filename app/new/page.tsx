import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { dailyLimit, remainingToday } from "@/lib/limits";
import NewQuizForm from "./NewQuizForm";

export const metadata = { title: "New quiz · Recallzy" };

export default async function NewQuizPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/new");

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <h1 className="text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">New quiz</h1>
      <NewQuizForm userId={user.id} remaining={await remainingToday(user.id)} limit={dailyLimit()} />
    </div>
  );
}
