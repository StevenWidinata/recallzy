/** A short message with a way onward, for pages that have nothing else to show. */
export default function Notice({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <h1 className="text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-lg text-lg leading-7 text-muted">{text}</p>
      <div className="mt-8 flex flex-wrap gap-3">{children}</div>
    </div>
  );
}
