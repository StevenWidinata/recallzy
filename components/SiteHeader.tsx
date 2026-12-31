import Link from "next/link";
import { getCurrentUser } from "@/lib/supabase/server";
import { buttonClass } from "./button";
import { LogoMark } from "./Logo";
import NavLink from "./NavLink";

export default async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-5 sm:px-8">
        <Link href="/" aria-label="Recallzy, home" translate="no" className="flex min-h-11 items-center gap-2 rounded-lg">
          <LogoMark />
          <span className={`text-xl font-bold tracking-tight ${user ? "hidden sm:inline" : ""}`}>Recallzy</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          {user ? (
            <>
              <NavLink href="/dashboard">
                <span className="min-[380px]:hidden">Quizzes</span>
                <span className="hidden min-[380px]:inline">My quizzes</span>
              </NavLink>
              <NavLink href="/settings">Settings</NavLink>
              <Link href="/new" className={`${buttonClass("primary", "md")} px-3! whitespace-nowrap sm:px-4!`}>
                New quiz
              </Link>
            </>
          ) : (
            <>
              <NavLink href="/login">Log in</NavLink>
              <Link href="/new" className={`${buttonClass("primary", "md")} px-3! whitespace-nowrap sm:px-4!`}>
                Make a quiz
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
