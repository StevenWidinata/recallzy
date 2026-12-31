import { Bar, LoadingPage } from "@/components/Skeleton";

export default function Loading() {
  return (
    <LoadingPage label="Loading your flashcards…">
      <div className="mx-auto max-w-xl">
        <Bar className="h-5 w-56" />
        <Bar className="mt-4 h-3 w-full" />
        <Bar className="mt-8 h-96 w-full" />
      </div>
    </LoadingPage>
  );
}
