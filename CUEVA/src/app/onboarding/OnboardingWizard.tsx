"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  BasicsFields,
  BioPhotoFields,
  EMPTY_DRAFT,
  GenreFields,
  LinkFields,
  SkillFields,
  StatusFields,
  type ProfileDraft,
} from "@/components/ProfileFormFields";
import {
  Avatar,
  AvailabilityBadge,
  GoalBadge,
  Stars,
} from "@/components/ui";

const STEPS = [
  { key: "basics", title: "The basics", sub: "How should collaborators reach you?" },
  { key: "skill", title: "Primary skill", sub: "What do you get hired / tagged in for?" },
  { key: "genres", title: "Genre tags", sub: "Up to 5 — this powers your discoverability." },
  { key: "links", title: "Portfolio links", sub: "Up to 3. Lead with your strongest work." },
  { key: "status", title: "Availability & goal", sub: "Set expectations before anyone pitches." },
  { key: "bio", title: "Bio & photo", sub: "One line that makes someone press play." },
] as const;

type SignupPayload = {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  city?: string;
};

export default function OnboardingWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromSignup = searchParams.get("from") === "signup";

  const [step, setStep] = useState(fromSignup ? 1 : 0);
  const [draft, setDraft] = useState<ProfileDraft>(EMPTY_DRAFT);
  const [lockedBasics, setLockedBasics] = useState(false);
  const [ready, setReady] = useState(!fromSignup);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("cueva_signup");
      if (!raw) {
        if (fromSignup) {
          router.replace("/login");
          return;
        }
        setReady(true);
        return;
      }
      const data = JSON.parse(raw) as SignupPayload;
      setDraft((prev) => ({
        ...prev,
        name: data.name ?? prev.name,
        email: data.email ?? prev.email,
        password: data.password ?? prev.password,
        phone: data.phone ?? prev.phone,
        city: data.city ?? prev.city,
      }));
      setLockedBasics(Boolean(data.email && data.password && data.name));
      if (fromSignup) setStep(1);
    } catch {
      // ignore bad payload
    } finally {
      setReady(true);
    }
  }, [fromSignup, router]);

  const set = (patch: Partial<ProfileDraft>) =>
    setDraft((prev) => ({ ...prev, ...patch }));

  const canContinue = () => {
    if (step === 0) {
      return (
        draft.name.trim().length > 1 &&
        !!draft.city &&
        draft.email.includes("@") &&
        draft.password.length >= 6
      );
    }
    if (step === 2) return draft.genres.length > 0;
    return true;
  };

  const submit = async () => {
    if (draft.password.length < 6) {
      setError("Password must be at least 6 characters. Go back to basics.");
      setStep(0);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/musicians", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          links: draft.links.filter((l) => l.trim()),
        }),
      });
      const data = (await res.json()) as {
        musician?: { id: string };
        error?: string;
      };
      if (!res.ok || !data.musician) {
        throw new Error(data.error ?? "Could not create profile");
      }
      sessionStorage.removeItem("cueva_signup");
      router.push(`/discover?welcome=1`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  };

  if (!ready) {
    return (
      <div className="mx-auto flex w-full max-w-5xl items-center justify-center px-4 py-24 text-sm text-muted">
        Loading your signup…
      </div>
    );
  }

  const current = STEPS[step];
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-[0.18em] text-accent-soft uppercase">
          Step {step + 1} of {STEPS.length}
          {fromSignup && " · finishing signup"}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {current.title}
        </h1>
        <p className="mt-1.5 text-sm text-muted">{current.sub}</p>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-deep via-accent to-accent-soft transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="card p-5 sm:p-6">
          <div key={current.key} className="rise">
            {step === 0 && (
              <BasicsFields draft={draft} set={set} locked={lockedBasics} />
            )}
            {step === 1 && <SkillFields draft={draft} set={set} />}
            {step === 2 && <GenreFields draft={draft} set={set} />}
            {step === 3 && <LinkFields draft={draft} set={set} />}
            {step === 4 && <StatusFields draft={draft} set={set} />}
            {step === 5 && <BioPhotoFields draft={draft} set={set} />}
          </div>

          {error && (
            <p className="mt-4 rounded-xl border border-hot/40 bg-hot/10 px-3 py-2 text-xs text-hot">
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center gap-3 border-t border-line-soft pt-5">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-medium text-white"
              >
                Back
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                disabled={!canContinue()}
                onClick={() => setStep((s) => s + 1)}
                className="btn-primary ml-auto rounded-xl px-6 py-2.5 text-sm disabled:opacity-40"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={submit}
                className="btn-primary ml-auto rounded-xl px-6 py-2.5 text-sm disabled:opacity-60"
              >
                {busy ? "Creating…" : "Finish & start browsing"}
              </button>
            )}
          </div>

          {step === 0 && (
            <p className="mt-4 text-xs text-faint">
              Already have an account?{" "}
              <Link href="/login" className="text-accent-soft hover:underline">
                Log in
              </Link>
            </p>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <p className="mb-2.5 text-xs font-semibold tracking-[0.14em] text-faint uppercase">
            Live preview
          </p>
          <div className="card p-4">
            <div className="flex items-start gap-3">
              <Avatar
                name={draft.name || "New Artist"}
                photo={draft.photo}
                size={52}
              />
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-[15px] font-semibold text-white">
                  {draft.name || "Your name"}
                </h3>
                <p className="truncate text-xs text-muted">
                  {draft.skill} · {draft.city}
                </p>
                <div className="mt-1.5">
                  <Stars rating={0} count={0} size={12} />
                </div>
              </div>
            </div>
            <p className="mt-3 min-h-10 text-[13px] leading-5 text-white/70">
              {draft.bio || "Your one-line bio shows up right here."}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {draft.genres.length === 0 ? (
                <span className="chip text-faint">No genres yet</span>
              ) : (
                draft.genres.map((g) => (
                  <span key={g} className="chip">
                    {g}
                  </span>
                ))
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line-soft pt-3">
              <AvailabilityBadge value={draft.availability} />
              <GoalBadge value={draft.goal} />
            </div>
            {draft.email && (
              <p className="mt-3 truncate text-[11px] text-faint">
                ✉️ {draft.email}
              </p>
            )}
          </div>
          <p className="mt-3 text-xs text-faint">
            This is exactly how you&apos;ll appear in Discover results.
          </p>
        </aside>
      </div>
    </div>
  );
}
