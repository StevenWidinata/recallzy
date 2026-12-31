"use client";

import { useRef, useState } from "react";
import { ACCEPTED_FILE_TYPES, formatBytes, kindOf } from "@/lib/files";
import { MAX_FILE_BYTES, MAX_FILES } from "@/lib/schemas";

const KIND_LABEL: Record<string, string> = { pdf: "PDF", image: "Photo", docx: "Word", pptx: "Slides" };

type Props = {
  files: File[];
  onChange: (files: File[]) => void;
  onError: (message: string | null) => void;
};

export default function UploadDropzone({ files, onChange, onError }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function addFiles(list: FileList | null) {
    if (!list) return;
    onError(null);
    const next = [...files];
    for (const file of Array.from(list)) {
      if (!kindOf(file.name)) {
        onError(`Recallzy can’t read “${file.name}”. Use a PDF, a photo, or a Word (.docx) or PowerPoint (.pptx) file.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        onError(`“${file.name}” is ${formatBytes(file.size)}, and the limit is 10 MB per file. Try exporting it smaller, or paste the text.`);
        continue;
      }
      if (next.some((f) => f.name === file.name && f.size === file.size)) continue;
      if (next.length >= MAX_FILES) {
        onError(`A quiz takes up to ${MAX_FILES} files. Remove one to add another.`);
        break;
      }
      next.push(file);
    }
    onChange(next);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={`flex min-h-44 w-full flex-col items-start justify-center gap-1 rounded-lg border-2 border-dashed px-6 py-8 text-left transition-colors duration-150 sm:px-8 ${
          dragging ? "border-brand-ink bg-brand-soft" : "border-control bg-surface hover:border-brand-ink hover:bg-brand-soft"
        }`}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="mb-3 h-7 w-7 text-brand-ink" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
        <span className="text-xl font-semibold">
          {dragging ? "Drop them here" : files.length > 0 ? "Add more files" : "Choose files"}
          <span className="hidden pointer-fine:inline">{dragging ? "" : ", or drop them here"}</span>
        </span>
        <span className="text-muted">
          PDF, photos, Word or PowerPoint. Up to {MAX_FILES} files, 10&nbsp;MB each.
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        tabIndex={-1}
        aria-label="Files with your material"
        accept={ACCEPTED_FILE_TYPES}
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {files.length > 0 && (
        <ul aria-label="Files you added" className="mt-3">
          {files.map((file, i) => (
            <li key={`${file.name}-${file.size}`} className="flex items-center gap-3 border-t border-border py-1 first:border-t-0">
              <span className="w-14 shrink-0 text-sm text-muted">{KIND_LABEL[kindOf(file.name) ?? ""] ?? "File"}</span>
              <span className="min-w-0 flex-1 truncate" title={file.name}>
                {file.name}
              </span>
              <span className="shrink-0 text-sm text-muted tabular-nums max-sm:hidden">{formatBytes(file.size)}</span>
              <button
                type="button"
                onClick={() => {
                  onError(null);
                  onChange(files.filter((_, j) => j !== i));
                }}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg text-muted hover:bg-raised hover:text-foreground"
                aria-label={`Remove ${file.name}`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="m6.5 6.5 11 11m0-11-11 11" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
