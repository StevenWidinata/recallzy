type Variant = "primary" | "secondary" | "quiet";
type Size = "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover",
  secondary: "border border-control bg-surface text-foreground hover:border-foreground hover:bg-raised",
  quiet: "text-brand-ink underline decoration-1 underline-offset-4 hover:decoration-2",
};

const SIZES: Record<Size, string> = {
  md: "min-h-11 px-4 text-base",
  lg: "min-h-12 px-6 text-base",
};

/** Shared look for buttons and for links that act like buttons. */
export function buttonClass(variant: Variant = "primary", size: Size = "lg") {
  return `inline-flex items-center justify-center rounded-lg text-center font-semibold transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100 ${VARIANTS[variant]} ${SIZES[size]}`;
}
