import Link from "next/link";
import { notFound } from "next/navigation";

import MusicianCard from "@/components/MusicianCard";
import PortfolioCard from "@/components/PortfolioCard";
import ProfileActions from "./ProfileActions";
import {
  Avatar,
  AvailabilityBadge,
  GoalBadge,
  Stars,
} from "@/components/ui";
import { availabilityLabel, goalLabel, timeAgo } from "@/lib/constants";
import { getInboxes, getMusician, getReviews, listMusicians } from "@/lib/queries";
import { getCurrentUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function MusicianPage({ params }: Props) {
  const { id } = await params;
  const musician = await getMusician(id);
  if (!musician) notFound();

  const [reviews, all, currentUserId] = await Promise.all([
    getReviews(id),
    listMusicians(),
    getCurrentUserId(),
  ]);

  const isSelf = currentUserId === musician.id;
  const { sent } = await getInboxes(currentUserId);
  const existing = sent.find((i) => i.toId === musician.id);

  const similar = all
    .filter(
      (m) =>
        m.id !== musician.id &&
        (m.skill === musician.skill ||
          m.genres.some((g) => musician.genres.includes(g))),
    )
    .slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/discover"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-white"
      >
        ← Back to discover
      </Link>

      <section className="card rise relative overflow-hidden">
        <div className="relative h-28 bg-gradient-to-br from-accent-deep/50 via-neutral-700/25 to-transparent sm:h-32">
          <div className="grid-lines absolute inset-0 opacity-60" />
        </div>

        <div className="relative px-5 pt-0 pb-5 sm:px-7 sm:pb-7">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="rounded-3xl ring-4 ring-surface">
                <Avatar
                  name={musician.name}
                  photo={musician.photo}
                  size={92}
                  ring={false}
                />
              </div>
              <div className="pb-1">
                <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {musician.name}
                  {musician.isDemoUser && (
                    <span className="rounded bg-accent/20 px-1.5 py-0.5 text-[10px] font-semibold text-accent-soft">
                      YOU
                    </span>
                  )}
                </h1>
                <p className="mt-0.5 text-sm text-muted">
                  {musician.skill} · {musician.city}
                </p>
                <div className="mt-1.5">
                  <Stars
                    rating={musician.rating}
                    count={musician.reviewCount}
                    size={15}
                  />
                </div>
              </div>
            </div>

            <ProfileActions
              target={musician}
              isSelf={isSelf}
              existingStatus={existing ? existing.status : null}
            />
          </div>

          <p className="mt-5 max-w-2xl text-[15px] leading-6 text-white/85">
            {musician.bio || "This artist hasn't written a bio yet."}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <AvailabilityBadge value={musician.availability} />
            <GoalBadge value={musician.goal} />
            <span className="chip">📍 {musician.city}</span>
            <span className="chip">🕒 active {timeAgo(musician.lastActiveAt)}</span>
            <span className="chip">
              ✨ joined {new Date(musician.createdAt).toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {musician.genres.map((g) => (
              <span key={g} className="chip chip-active">
                {g}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-6">
          <section>
            <h2 className="mb-3 text-sm font-semibold tracking-[0.14em] text-faint uppercase">
              Portfolio
            </h2>
            {musician.links.length === 0 ? (
              <div className="card p-6 text-sm text-muted">
                No portfolio links added yet.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {musician.links.map((link) => (
                  <PortfolioCard key={link} url={link} />
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-sm font-semibold tracking-[0.14em] text-faint uppercase">
              Reviews
            </h2>
            {reviews.length === 0 ? (
              <div className="card p-6 text-sm text-muted">
                No reviews yet — be the first to collaborate and leave one.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {reviews.map((r) => (
                  <article key={r.id} className="card p-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={r.author} size={34} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {r.author}
                        </p>
                        <p className="truncate text-[11px] text-faint">
                          {r.authorRole} · {timeAgo(r.createdAt)}
                        </p>
                      </div>
                      <Stars rating={r.rating} size={12} />
                    </div>
                    <p className="mt-3 text-[13px] leading-5 text-white/80">
                      “{r.comment}”
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <section className="card p-5">
            <h2 className="mb-3 text-sm font-semibold tracking-[0.14em] text-faint uppercase">
              At a glance
            </h2>
            <dl className="flex flex-col gap-3 text-sm">
              <Row label="Primary skill" value={musician.skill} />
              <Row label="Availability" value={availabilityLabel(musician.availability)} />
              <Row label="Collab goal" value={goalLabel(musician.goal)} />
              <Row label="Based in" value={musician.city} />
              <Row
                label="Contact"
                value={
                  isSelf || existing?.status === "accepted"
                    ? musician.email
                    : "Unlocks on accept"
                }
              />
            </dl>
          </section>

          {similar.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold tracking-[0.14em] text-faint uppercase">
                Similar artists
              </h2>
              <div className="flex flex-col gap-3">
                {similar.map((m, i) => (
                  <MusicianCard key={m.id} m={m} index={i} />
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line-soft pb-2.5 last:border-0 last:pb-0">
      <dt className="text-xs text-faint">{label}</dt>
      <dd className="max-w-[60%] truncate text-right text-[13px] font-medium text-white/90">
        {value}
      </dd>
    </div>
  );
}
