"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { NOTES, NOTES_TITLE } from "./notes";

const TOTAL = NOTES.length;
const START_LINE = 2; // lines left uncovered at first
const START_Y = 37; // about where that line begins, until the page is measured

/** A page of notes under a blue film. Highlighted words go black until you slide the film down. */
export default function CoverSheet() {
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; startValue: number } | null>(null);
  const [line, setLine] = useState(START_LINE); // lines showing above the film
  const [y, setY] = useState(START_Y); // the film's position, in % of the page
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);

  /** Where each line starts (and the last one ends), in % of the page. */
  function edges() {
    const root = rootRef.current!;
    const items = [...root.querySelectorAll<HTMLElement>("[data-line]")];
    const last = items[items.length - 1];
    return [...items.map((el) => el.offsetTop), last.offsetTop + last.offsetHeight].map((px) => (px / root.offsetHeight) * 100);
  }

  function settle(next: number) {
    const target = Math.min(TOTAL, Math.max(0, next));
    setLine(target);
    setY(edges()[target]);
  }

  // Keep the film on a line, never through a word, also when the text wraps differently.
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setY(edges()[line]));
    observer.observe(rootRef.current!);
    return () => observer.disconnect();
  }, [line]);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    // On touch screens only the grip drags, so a swipe over the notes still scrolls the page.
    const onGrip = (e.target as HTMLElement).closest("[role=slider]");
    if (e.button !== 0 || (e.pointerType !== "mouse" && !onGrip)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, startValue: y };
    setDragging(true);
    setTouched(true);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current) return;
    const all = edges();
    const moved = ((e.clientY - drag.current.startY) / rootRef.current!.offsetHeight) * 100;
    setY(Math.min(all[TOTAL], Math.max(all[0], drag.current.startValue + moved)));
  }

  function onPointerEnd() {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    const all = edges();
    settle(all.reduce((best, edge, i) => (Math.abs(edge - y) < Math.abs(all[best] - y) ? i : best), 0));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const next = { ArrowDown: line + 1, ArrowRight: line + 1, ArrowUp: line - 1, ArrowLeft: line - 1, Home: 0, End: TOTAL }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setTouched(true);
    settle(next);
  }

  return (
    <div
      ref={rootRef}
      className={`relative select-none ${touched ? "" : "cover-intro"} ${dragging ? "" : "cover-settle"}`}
      style={{ "--y": `${y}%` } as React.CSSProperties}
    >
      <div className="rounded-md bg-paper text-paper-ink shadow-[0_1px_2px_rgb(22_27_38/0.12),0_18px_40px_-12px_rgb(22_27_38/0.22)]">
        <Notes />
      </div>

      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        className={`cover-film absolute inset-y-0 -right-3 -left-3 sm:-right-5 sm:-left-5 ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
      >
        <div className="absolute inset-0 overflow-hidden rounded-lg bg-film/85 shadow-[0_-6px_18px_-8px_rgb(16_27_82/0.45)]">
          <div aria-hidden="true" className="cover-copy absolute inset-y-0 right-3 left-3 bg-film text-film-ink sm:right-5 sm:left-5">
            <Notes covered />
          </div>
          <div className="absolute inset-x-0 top-0 h-px bg-white/70" />
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Blue film over the notes. Move it down to show the answers"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={TOTAL}
          aria-valuenow={line}
          aria-valuetext={line === TOTAL ? "All answers showing" : `${line} of ${TOTAL} answers showing`}
          onKeyDown={onKeyDown}
          className="absolute -top-6 -right-2 grid h-12 w-10 touch-none place-items-center rounded-lg bg-film-hidden text-white shadow-[0_4px_10px_-2px_rgb(16_27_82/0.5)] sm:-right-5"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m8 8 4-4 4 4M8 16l4 4 4-4M12 4v16" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Notes({ covered = false }: { covered?: boolean }) {
  return (
    <div className="px-5 py-6 sm:px-8 sm:py-8">
      <p className="text-xl font-semibold">{NOTES_TITLE}</p>
      <ul className="mt-3">
        {NOTES.map((line, i) => (
          <li key={i} data-line={covered ? undefined : i} className={`border-t py-3 text-lg leading-7 ${covered ? "border-film-hidden/20" : "border-paper-rule"}`}>
            {line.map((part, j) =>
              typeof part === "string" ? (
                part
              ) : covered ? (
                <span key={j} className="marked bg-film-hidden! text-film-hidden!">
                  {part.term}
                </span>
              ) : (
                <mark key={j} className="marked">
                  {part.term}
                </mark>
              ),
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
