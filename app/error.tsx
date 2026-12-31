"use client";

import { useEffect } from "react";
import Link from "next/link";
import { buttonClass } from "@/components/button";
import Notice from "@/components/Notice";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Notice
      title="This page didn’t load"
      text="Recallzy couldn’t reach its server. Your quizzes and results are not affected. Wait a moment, then try again."
    >
      <button type="button" onClick={() => retry()} className={buttonClass()}>
        Try again
      </button>
      <Link href="/" className={buttonClass("secondary")}>
        Go to the front page
      </Link>
    </Notice>
  );
}
