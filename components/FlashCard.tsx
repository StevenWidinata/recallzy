type Props = {
  ref?: React.Ref<HTMLButtonElement>;
  front: string;
  back: string;
  explanation?: string | null;
  /** Whether the film is off the answer. */
  lifted: boolean;
  /** How many cards to show waiting underneath (0 to 2). */
  behind: number;
  onToggle: () => void;
};

/** A card with its answer under the film. The question stays in view when the film comes off. */
export default function FlashCard({ ref, front, back, explanation, lifted, behind, onToggle }: Props) {
  return (
    <div className="relative pb-4">
      {behind > 1 && <span aria-hidden="true" className="absolute inset-x-6 bottom-0 h-12 rounded-lg border border-control bg-raised" />}
      {behind > 0 && <span aria-hidden="true" className="absolute inset-x-3 bottom-2 h-12 rounded-lg border border-control bg-raised" />}

      <button
        ref={ref}
        type="button"
        onClick={onToggle}
        aria-expanded={lifted}
        className="next-in relative flex min-h-96 w-full flex-col overflow-hidden rounded-lg border border-control bg-paper text-left text-paper-ink"
      >
        <span className="flex w-full flex-1 items-center px-6 py-8 text-xl leading-8 font-semibold break-words sm:px-8 sm:text-2xl">
          <span className="min-w-0">{front}</span>
        </span>

        <span className="relative flex min-h-48 w-full flex-col justify-center overflow-hidden border-t border-paper-rule px-6 py-6 sm:px-8">
          <span className={`min-w-0 break-words ${lifted ? "" : "invisible"}`}>
            <span className="text-xl leading-8">
              <span className="marked">{back}</span>
            </span>
            {explanation && explanation !== back && <span className="mt-3 block leading-7">{explanation}</span>}
          </span>
          <span
            className={`absolute inset-0 flex items-center bg-film px-6 font-semibold text-film-ink transition-transform duration-300 ease-out motion-reduce:transition-none sm:px-8 ${
              lifted ? "translate-y-[101%]" : ""
            }`}
          >
            <span className={lifted ? "invisible" : ""}>Lift the film</span>
          </span>
        </span>
      </button>
    </div>
  );
}
