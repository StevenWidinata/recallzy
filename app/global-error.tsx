"use client";

/** Last resort, when even the page frame fails. It can't use the site's styles or components. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ colorScheme: "light dark", fontFamily: "system-ui, sans-serif", margin: 0, padding: "4rem 1.25rem", lineHeight: 1.5 }}>
        <title>Recallzy didn’t load</title>
        <h1 style={{ fontSize: "2rem", margin: 0 }}>Recallzy didn’t load</h1>
        <p>Your quizzes and results are not affected. Wait a moment, then try again.</p>
        <button
          type="button"
          onClick={() => retry()}
          style={{ minHeight: 48, padding: "0 1.5rem", border: 0, borderRadius: 8, background: "#2347d6", color: "#fff", font: "inherit", fontWeight: 600 }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
