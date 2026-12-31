"use client";

import { useState } from "react";
import ExplanationPanel from "@/components/ExplanationPanel";
import OptionButton from "@/components/OptionButton";
import { buttonClass } from "@/components/button";
import { NOTES_TITLE } from "./notes";

const ANSWER = "Hippocampus";
const OPTIONS: Record<string, string | null> = {
  Amygdala: "The amygdala gives a memory its emotional weight, such as fear. It doesn’t do the work of storing new experiences.",
  Hippocampus: null,
  Cerebellum: "The cerebellum handles balance and practised movements, such as riding a bike, not memories of what happened to you.",
  "Brain stem": "The brain stem keeps you breathing and awake. It isn’t where new memories are formed.",
};

/** One real question from the sample notes, using the same components as the quiz itself. */
export default function TryQuestion() {
  const [picked, setPicked] = useState<string | null>(null);

  function state(option: string) {
    if (!picked) return "idle" as const;
    if (option === ANSWER) return "correct" as const;
    return option === picked ? ("wrong" as const) : ("dimmed" as const);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
      <div>
        <h3 id="try-question" className="text-xl font-semibold">
          Which part of the brain helps turn new experiences into lasting memories?
        </h3>
        <div role="group" aria-labelledby="try-question" className="mt-5 space-y-2">
          {Object.keys(OPTIONS).map((option, i) => (
            <OptionButton
              key={option}
              label={"ABCD"[i]}
              text={option}
              state={state(option)}
              disabled={picked !== null}
              onClick={() => setPicked(option)}
            />
          ))}
        </div>
      </div>

      <div className="lg:min-h-80">
        {picked ? (
          <>
            <ExplanationPanel
              correct={picked === ANSWER}
              correctAnswer={ANSWER}
              userAnswer={picked}
              whyWrong={OPTIONS[picked]}
              explanation="The hippocampus links the parts of an experience together, so you can bring it back later. People with damage to it struggle to form new memories."
              sourceHint={`${NOTES_TITLE}, first line`}
            />
            <button type="button" onClick={() => setPicked(null)} className={`${buttonClass("secondary", "md")} mt-4`}>
              Try another answer
            </button>
          </>
        ) : (
          <div className="flex h-full items-center rounded-lg bg-raised p-6 text-muted lg:p-10">
            <p className="max-w-sm">
              Pick an answer and the reason shows up here. Pick a wrong one on purpose, because that explanation is the useful one.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
