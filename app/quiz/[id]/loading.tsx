import { Bar, LoadingPage } from "@/components/Skeleton";

export default function Loading() {
  return (
    <LoadingPage label="Loading your quiz…">
      <Bar className="h-5 w-56" />
      <Bar className="mt-4 h-3 w-full" />
      <div className="mt-12 max-w-lg">
        <Bar className="h-7 w-full" />
        <Bar className="mt-3 h-7 w-3/5" />
        <Bar className="mt-8 h-14 w-full" />
        <Bar className="mt-2 h-14 w-full" />
        <Bar className="mt-2 h-14 w-full" />
      </div>
    </LoadingPage>
  );
}
