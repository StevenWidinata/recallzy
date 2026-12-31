import { Bar, LoadingPage } from "@/components/Skeleton";

export default function Loading() {
  return (
    <LoadingPage label="Loading your quizzes…">
      <h1 className="text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">My quizzes</h1>
      <Bar className="mt-4 h-5 w-72 max-w-full" />
      <div className="mt-8 max-w-2xl">
        {[0, 1, 2].map((i) => (
          <div key={i} className="border-t border-border py-6 first:border-t-0 first:pt-0">
            <Bar className="h-6 w-3/5" />
            <Bar className="mt-3 h-5 w-2/5" />
            <Bar className="mt-5 h-3 w-4/5" />
          </div>
        ))}
      </div>
    </LoadingPage>
  );
}
