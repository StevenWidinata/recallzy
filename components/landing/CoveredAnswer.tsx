"use client";

import { useState } from "react";

/** An answer under a strip of film. Press to lift it, press again to cover it. */
export default function CoveredAnswer({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className="group relative block min-h-20 w-full overflow-hidden rounded-md bg-raised px-4 py-3 text-left"
    >
      <span className={open ? "" : "invisible"}>{children}</span>
      <span
        className={`absolute inset-0 flex items-center rounded-md bg-film px-4 font-semibold text-film-ink transition-transform duration-300 ease-out motion-reduce:transition-none ${
          open ? "translate-x-[101%]" : "group-hover:translate-x-1.5"
        }`}
      >
        <span className={open ? "invisible" : ""}>Show the answer</span>
      </span>
    </button>
  );
}
