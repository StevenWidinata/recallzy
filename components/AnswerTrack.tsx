export type Mark = "right" | "wrong" | "current" | "todo";

const MARKS: Record<Mark, string> = {
  right: "bg-success",
  wrong: "shadow-[inset_0_0_0_2px_var(--danger)]", // hollow, so it reads without colour too
  current: "bg-brand",
  todo: "bg-border",
};

/** One mark per question: solid for right, hollow for wrong. Say the same thing in text next to it. */
export default function AnswerTrack({ marks }: { marks: Mark[] }) {
  return (
    <div aria-hidden="true" className="flex gap-0.5 sm:gap-1">
      {marks.map((mark, i) => (
        <span key={i} className={`h-3 min-w-0 flex-1 rounded-sm transition-colors duration-200 ${MARKS[mark]}`} />
      ))}
    </div>
  );
}

/** Right answers first, then the missed ones. */
export function tally(right: number, total: number): Mark[] {
  return Array.from({ length: total }, (_, i) => (i < right ? "right" : "wrong"));
}
