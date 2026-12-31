import { ResultIcon } from "./OptionButton";

type Props = {
  correct: boolean;
  correctAnswer: string;
  explanation: string;
  /** Why the student's chosen (wrong) option is wrong, if known. */
  whyWrong?: string | null;
  userAnswer?: string | null;
  sourceHint?: string | null;
};

export default function ExplanationPanel({ correct, correctAnswer, explanation, whyWrong, userAnswer, sourceHint }: Props) {
  return (
    <div className={`relative overflow-hidden rounded-lg p-5 sm:p-6 ${correct ? "bg-success-soft" : "bg-danger-soft"}`} role="status">
      <p className={`flex items-center gap-2 text-xl font-semibold ${correct ? "text-success" : "text-danger"}`}>
        <ResultIcon correct={correct} />
        {correct ? "Right" : "Not quite"}
      </p>

      {!correct && userAnswer && whyWrong && (
        <div className="mt-4">
          <p className="font-semibold break-words">Why it isn’t “{userAnswer}”</p>
          <p className="mt-1 break-words">{whyWrong}</p>
        </div>
      )}

      <div className="mt-4">
        <p className="font-semibold break-words">
          {correct && (!userAnswer || userAnswer === correctAnswer) ? (
            "Why that’s right"
          ) : (
            <>
              {correct ? "In full, it’s" : "The answer is"} <span className="marked">{correctAnswer}</span>
            </>
          )}
        </p>
        <p className="mt-1 break-words">{explanation}</p>
      </div>

      {sourceHint && <p className="mt-4 text-sm break-words text-muted">In your notes: {sourceHint}</p>}
      <span aria-hidden="true" className="film-off absolute inset-0 bg-film" />
    </div>
  );
}

/** What sits in the panel's place until you answer: the reason, still under the film. */
export function CoveredPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg bg-film p-5 text-film-ink sm:p-6 lg:min-h-72">
      <p className="font-semibold">{children}</p>
      <div aria-hidden="true" className="hidden space-y-3 lg:block">
        {["w-2/5", "w-11/12", "w-4/5", "w-3/5"].map((w) => (
          <span key={w} className={`block h-5 rounded-[3px] bg-film-hidden ${w}`} />
        ))}
      </div>
    </div>
  );
}
