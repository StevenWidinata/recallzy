/** Where to go after logging in. Only paths on this site are allowed, anything else goes to the quiz list. */
export function safeNext(next: string | null): string {
  const fallback = "/dashboard";
  if (!next?.startsWith("/")) return fallback;
  try {
    // Browsers read "//evil.com" and "/\evil.com" as another site, so let the URL parser decide.
    const base = "https://recallzy.invalid";
    const url = new URL(next, base);
    return url.origin === base ? url.pathname + url.search + url.hash : fallback;
  } catch {
    return fallback;
  }
}
