/** A highlighted word, half of it gone black under the blue film. */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={className}>
      <rect x="1" y="11" width="22" height="10" rx="2" fill="#FFE45C" />
      <rect x="12" y="3" width="19" height="26" rx="3" fill="#2F55E8" />
      <path d="M12 11h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-9z" fill="#101B52" />
    </svg>
  );
}
