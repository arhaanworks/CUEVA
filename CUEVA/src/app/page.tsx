import Link from "next/link";

import MusicianCard from "@/components/MusicianCard";
import { Avatar, SectionTitle } from "@/components/ui";
import { GENRES, SKILLS } from "@/lib/constants";
import { getStats, listMusicians } from "@/lib/queries";

const STEPS = [
  {
    n: "01",
    icon: "🎚️",
    title: "Create your profile",
    body: "Skill, genres, portfolio links, availability. Takes about 90 seconds — no label, no gatekeeper.",
  },
  {
    n: "02",
    icon: "🔎",
    title: "Discover collaborators",
    body: "Filter by skill, genre, city and whether they want paid work or a fun release. Real people, actually active.",
  },
  {
    n: "03",
    icon: "🤝",
    title: "Start collaborating",
    body: "Send a structured invite with scope, timeline and budget. When they accept, contact details unlock.",
  },
];

export default async function LandingPage() {
  let featured: Awaited<ReturnType<typeof listMusicians>> = [];
  let stats = { musicians: 0, collabs: 0, cities: 0 };
  try {
    const [all, s] = await Promise.all([listMusicians(), getStats()]);
    featured = all.filter((m) => !m.isDemoUser).slice(0, 4);
    stats = s;
  } catch {
    featured = [];
  }

  const socialCount = 2400 + stats.musicians;

  return (
    <div className="relative">
      <section className="relative overflow-hidden">
        <div className="aurora" />
        <div className="grid-lines absolute inset-0" />
        <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-20 lg:pb-24">
          <div className="rise">
            <span className="chip border-accent/40 bg-accent/10 text-accent-soft">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-accent" />
              India-first · built for independent artists
            </span>

            <h1 className="mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-white sm:text-6xl">
              Find your next
              <span className="block bg-gradient-to-r from-neutral-200 via-accent-soft to-accent bg-clip-text text-transparent">
                collaborator
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-[15px] leading-6 text-muted sm:text-base">
              Cueva connects independent producers, vocalists, lyricists,
              session musicians and engineers across India. Build a profile,
              search by skill and genre, and send collab invites that actually
              say what the work is.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/login"
                className="btn-primary rounded-2xl px-6 py-3.5 text-center text-[15px]"
              >
                Join as a Musician
              </Link>
              <Link
                href="/discover"
                className="btn-ghost rounded-2xl px-6 py-3.5 text-center text-[15px] font-medium text-white"
              >
                Browse Talent →
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-3">
                {featured.slice(0, 5).map((m) => (
                  <span key={m.id} className="rounded-2xl ring-2 ring-ink">
                    <Avatar name={m.name} photo={m.photo} size={34} ring={false} />
                  </span>
                ))}
              </div>
              <p className="text-sm text-muted">
                <span className="font-semibold text-white">
                  {socialCount.toLocaleString("en-IN")} musicians
                </span>{" "}
                already collaborating
              </p>
            </div>
          </div>

          <div className="rise relative" style={{ animationDelay: "120ms" }}>
            <div className="relative overflow-hidden rounded-3xl border border-line bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero.jpg"
                alt="Musician producing in a neon-lit home studio"
                className="h-[300px] w-full object-cover sm:h-[420px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-line bg-ink/80 p-3 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Avatar name="Arjun Nair" size={38} />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Arjun Nair
                    </p>
                    <p className="text-[11px] text-muted">
                      Producer · Bengaluru · Lo-fi
                    </p>
                  </div>
                </div>
                <span className="rounded-lg bg-mint/15 px-2.5 py-1 text-[11px] font-semibold text-mint">
                  Open to collab
                </span>
              </div>
            </div>

            <div
              className="card pop absolute -top-4 -left-3 hidden w-52 p-3 shadow-2xl sm:block"
              style={{ animationDelay: "420ms" }}
            >
              <p className="text-[11px] text-faint">New invite</p>
              <p className="mt-0.5 text-[13px] leading-4 font-medium text-white">
                “Need a Hindi topline for an 82bpm lo-fi single”
              </p>
              <p className="mt-2 text-[11px] font-semibold text-mint">
                ₹12,000 · 2 weeks
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line-soft bg-ink-2/60">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-px overflow-hidden px-4 py-8 sm:px-6 md:grid-cols-4">
          {[
            { k: `${socialCount.toLocaleString("en-IN")}+`, v: "Musicians on Cueva" },
            { k: `${(640 + stats.collabs).toLocaleString("en-IN")}`, v: "Collabs started" },
            { k: `${stats.cities || 14}`, v: "Cities represented" },
            { k: "92%", v: "Invites answered in 48h" },
          ].map((s) => (
            <div key={s.v} className="px-2 text-center md:text-left">
              <p className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {s.k}
              </p>
              <p className="mt-1 text-xs text-muted">{s.v}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionTitle
          eyebrow="How it works"
          title="Three steps to your next release"
          sub="No DM roulette, no cold comment sections. Structured intros between people who are actually looking."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              className="card card-hover rise relative overflow-hidden p-5"
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <span className="absolute -top-4 right-2 text-6xl font-bold text-white/4">
                {s.n}
              </span>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent/12 text-xl">
                {s.icon}
              </span>
              <h3 className="mt-4 text-base font-semibold text-white">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 sm:pb-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <SectionTitle
            eyebrow="On Cueva right now"
            title="Recently active talent"
          />
          <Link
            href="/discover"
            className="btn-ghost mb-6 rounded-xl px-4 py-2 text-sm font-medium text-white"
          >
            See all →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((m, i) => (
            <MusicianCard key={m.id} m={m} index={i} />
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="card relative overflow-hidden p-8 sm:p-12">
          <div className="aurora opacity-60" />
          <div className="relative">
            <h2 className="max-w-xl text-2xl font-semibold tracking-tight text-white sm:text-4xl">
              Every skill, every genre, one directory.
            </h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {SKILLS.map((s) => (
                <span key={s} className="chip chip-active">
                  {s}
                </span>
              ))}
              {GENRES.map((g) => (
                <span key={g} className="chip">
                  {g}
                </span>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/login"
                className="btn-primary rounded-2xl px-6 py-3.5 text-center text-[15px]"
              >
                Create your profile
              </Link>
              <Link
                href="/discover"
                className="btn-ghost rounded-2xl px-6 py-3.5 text-center text-[15px] font-medium text-white"
              >
                Browse talent
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
