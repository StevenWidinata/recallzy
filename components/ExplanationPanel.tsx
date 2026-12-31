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
    <div className={`rounded-lg p-5 sm:p-6 ${correct ? "bg-success-soft" : "bg-danger-soft"}`} role="status">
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
          {correct ? (
            "Why that’s right"
          ) : (
            <>
              The answer is <span className="marked">{correctAnswer}</span>
            </>
          )}
        </p>
        <p className="mt-1 break-words">{explanation}</p>
      </div>

      {sourceHint && <p className="mt-4 text-sm break-words text-muted">In your notes: {sourceHint}</p>}
    </div>
  );
}
