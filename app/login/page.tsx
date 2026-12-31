import { Suspense } from "react";
import CoverSheet from "@/components/landing/CoverSheet";
import LoginForm from "./LoginForm";

export const metadata = { title: "Log in · Recallzy" };

export default function LoginPage() {
  return (
    <div className="overflow-clip">
      <div className="mx-auto grid max-w-6xl items-center gap-20 px-5 py-12 sm:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_1.05fr]">
        <div className="mx-auto w-full max-w-sm lg:mx-0">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
        <div className="hidden lg:block">
          <CoverSheet />
        </div>
      </div>
    </div>
  );
}
