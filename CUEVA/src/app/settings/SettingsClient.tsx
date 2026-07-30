"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  BasicsFields,
  BioPhotoFields,
  GenreFields,
  LinkFields,
  SkillFields,
  StatusFields,
  type ProfileDraft,
} from "@/components/ProfileFormFields";
import { Avatar, AvailabilityBadge, Stars } from "@/components/ui";
import { AVAILABILITY, timeAgo } from "@/lib/constants";
import type { MusicianDTO, ReviewDTO } from "@/lib/dto";

export default function SettingsClient({
  user,
  reviews,
}: {
  user: MusicianDTO;
  reviews: ReviewDTO[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<ProfileDraft>({
    name: user.name,
    email: user.email,
    password: "",
    phone: user.phone,
    city: user.city,
    skill: user.skill,
    genres: user.genres,
    links: [user.links[0] ?? "", user.links[1] ?? "", user.links[2] ?? ""],
    availability: user.availability,
    goal: user.goal,
    bio: user.bio,
    photo: user.photo,
  });
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (patch: Partial<ProfileDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setSaved(false);
  };

  const save = async (patch?: Partial<ProfileDraft>) => {
    const payload = { ...draft, ...patch };
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/musicians/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          links: payload.links.filter((l) => l.trim()),
        }),
      });
      if (!res.ok) throw new Error("Could not save changes");
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 2600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const avgRating = user.rating;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            My profile
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Everything here is what collaborators see in search.
          </p>
        </div>
        <Link
          href={`/musician/${user.id}`}
          className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-medium text-white"
        >
          View public profile →
        </Link>
      </div>

      <div className="card mb-6 flex flex-wrap items-center gap-4 p-5">
        <Avatar name={draft.name} photo={draft.photo} size={60} />
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-white">{draft.name}</p>
          <p className="text-xs text-muted">
            {draft.skill} · {draft.city} · active {timeAgo(user.lastActiveAt)}
          </p>
          <div className="mt-1.5">
            <Stars rating={avgRating} count={user.reviewCount} size={13} />
          </div>
        </div>
        <div className="flex flex-col items-start gap-2">
          <p className="text-[11px] tracking-wide text-faint uppercase">
            Quick availability toggle
          </p>
          <div className="flex flex-wrap gap-1.5">
            {AVAILABILITY.map((a) => (
              <button
                key={a.value}
                type="button"
                onClick={() => {
                  set({ availability: a.value });
                  void save({ availability: a.value });
                }}
                className={`chip ${
                  draft.availability === a.value ? "chip-active" : ""
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-5">
          <Panel title="Basics">
            <BasicsFields draft={draft} set={set} showPassword={false} />
          </Panel>
          <Panel title="Primary skill">
            <SkillFields draft={draft} set={set} />
          </Panel>
          <Panel title="Genre tags">
            <GenreFields draft={draft} set={set} />
          </Panel>
          <Panel title="Portfolio links">
            <LinkFields draft={draft} set={set} />
          </Panel>
          <Panel title="Availability & collaboration goal">
            <StatusFields draft={draft} set={set} />
          </Panel>
          <Panel title="Bio & photo">
            <BioPhotoFields draft={draft} set={set} />
          </Panel>

          {error && (
            <p className="rounded-xl border border-hot/40 bg-hot/10 px-3 py-2 text-xs text-hot">
              {error}
            </p>
          )}
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-20 lg:self-start">
          <div className="card p-5">
            <h2 className="mb-1 text-sm font-semibold text-white">
              Ratings & reviews
            </h2>
            <div className="mb-3 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-white">
                {avgRating.toFixed(1)}
              </span>
              <Stars rating={avgRating} count={user.reviewCount} size={13} />
            </div>
            {reviews.length === 0 ? (
              <p className="text-xs text-muted">
                No reviews yet. Finish a collab and ask for one.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {reviews.map((r) => (
                  <div key={r.id} className="border-t border-line-soft pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[13px] font-medium text-white">
                        {r.author}
                      </p>
                      <Stars rating={r.rating} size={11} />
                    </div>
                    <p className="text-[11px] text-faint">{r.authorRole}</p>
                    <p className="mt-1.5 text-[12px] leading-5 text-white/75">
                      “{r.comment}”
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <h2 className="mb-2 text-sm font-semibold text-white">
              Profile status
            </h2>
            <AvailabilityBadge value={draft.availability} />
            <p className="mt-3 text-xs text-muted">
              Profiles marked <b className="text-white">Busy</b> stay visible but
              drop below active artists in Discover.
            </p>
          </div>
        </aside>
      </div>

      <div className="sticky bottom-20 z-30 mt-6 md:bottom-4">
        <div className="card flex items-center gap-3 border-accent/30 p-3 shadow-2xl">
          <p className="flex-1 text-xs text-muted">
            {saved ? (
              <span className="font-medium text-mint">
                ✓ Profile saved — you&apos;re live in Discover.
              </span>
            ) : (
              "Changes aren't live until you save."
            )}
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void save()}
            className="btn-primary rounded-xl px-6 py-2.5 text-sm disabled:opacity-60"
          >
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-5">
      <h2 className="mb-4 text-xs font-semibold tracking-[0.14em] text-faint uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}
