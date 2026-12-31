type State = "idle" | "correct" | "wrong" | "dimmed";

const STYLES: Record<State, string> = {
  idle: "border-control bg-surface hover:border-brand-ink hover:bg-brand-soft",
  correct: "border-success bg-success-soft",
  wrong: "border-danger bg-danger-soft",
  dimmed: "border-border bg-surface text-muted",
};

const BADGES: Record<State, string> = {
  idle: "bg-raised text-muted",
  correct: "bg-success text-surface",
  wrong: "bg-danger text-surface",
  dimmed: "bg-raised text-muted",
};

type Props = {
  label: string; // "A", "B", …
  text: string;
  state: State;
  disabled: boolean;
  onClick: () => void;
};

export default function OptionButton({ label, text, state, disabled, onClick }: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-14 w-full items-center gap-3 rounded-lg border px-3 py-3 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.99] disabled:active:scale-100 ${STYLES[state]}`}
    >
      <span className={`grid h-8 w-8 shrink-0 place-items-center self-start rounded-md font-semibold ${BADGES[state]}`}>
        {state === "correct" || state === "wrong" ? <ResultIcon correct={state === "correct"} /> : label}
      </span>
      <span className="min-w-0 break-words">
        {text}
        {state === "correct" && <span className="sr-only"> (right answer)</span>}
        {state === "wrong" && <span className="sr-only"> (your answer, wrong)</span>}
      </span>
    </button>
  );
}

export function ResultIcon({ correct }: { correct: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={correct ? "m5 12.5 4.5 4.5L19 7.5" : "M6.5 6.5l11 11m0-11-11 11"} />
    </svg>
  );
}
