import { Suspense } from "react";

import OnboardingWizard from "./OnboardingWizard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Join Cueva · Build your musician profile",
};

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex w-full max-w-5xl items-center justify-center px-4 py-24 text-sm text-muted">
          Loading profile builder…
        </div>
      }
    >
      <OnboardingWizard />
    </Suspense>
  );
}
