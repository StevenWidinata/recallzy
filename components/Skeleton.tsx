/** A still, grey stand-in for text that is on its way. */
export function Bar({ className }: { className: string }) {
  return <span aria-hidden="true" className={`block rounded-[3px] bg-border ${className}`} />;
}

export function LoadingPage({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <p role="status" className="sr-only">
        {label}
      </p>
      {children}
    </div>
  );
}
