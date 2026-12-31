import Link from "next/link";
import { buttonClass } from "@/components/button";
import Notice from "@/components/Notice";

export const metadata = { title: "Page not found · Recallzy" };

export default function NotFound() {
  return (
    <Notice title="There’s nothing at this address" text="The quiz may have been deleted, or it belongs to another account. Quizzes are only visible to the person who made them.">
      <Link href="/dashboard" className={buttonClass()}>
        My quizzes
      </Link>
      <Link href="/new" className={buttonClass("secondary")}>
        New quiz
      </Link>
    </Notice>
  );
}
