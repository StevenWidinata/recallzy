"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const current = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`flex min-h-11 items-center rounded-lg px-2 whitespace-nowrap transition-colors hover:text-foreground sm:px-3 ${
        current ? "font-semibold text-foreground" : "text-muted"
      }`}
    >
      {children}
    </Link>
  );
}
