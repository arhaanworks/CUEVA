"use client";

import { useMemo, useState } from "react";

import MusicianCard from "@/components/MusicianCard";
import { EmptyState } from "@/components/ui";
import { AVAILABILITY, CITIES, GENRES, GOALS, SKILLS } from "@/lib/constants";
import type { MusicianDTO } from "@/lib/dto";

type Sort = "active" | "newest" | "rating";

const SORTS: { value: Sort; label: string }[] = [
  { value: "active", label: "Recently active" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top rated" },
];

export default function DiscoverClient({
  musicians,
  welcome = false,
}: {
  musicians: MusicianDTO[];
  welcome?: boolean;
}) {
  const [q, setQ] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [availability, setAvailability] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [sort, setSort] = useState<Sort>("active");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const toggle = (
    value: string,
    list: string[],
    set: (next: string[]) => void,
  ) => {
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const activeCount =
    skills.length +
    genres.length +
    availability.length +
    goals.length +
    (city ? 1 : 0);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = musicians.filter((m) => {
      if (skills.length && !skills.includes(m.skill)) return false;
      if (genres.length && !genres.some((g) => m.genres.includes(g))) return false;
      if (city && m.city !== city) return false;
      if (availability.length && !availability.includes(m.availability))
        return false;
      if (goals.length && !goals.includes(m.goal)) return false;
      if (needle) {
        const hay = [m.name, m.bio, m.skill, m.city, ...m.genres]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sort === "newest") {
        return +new Date(b.createdAt) - +new Date(a.createdAt);
      }
      if (sort === "rating") {
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      }
      return +new Date(b.lastActiveAt) - +new Date(a.lastActiveAt);
    });
  }, [musicians, q, skills, genres, city, availability, goals, sort]);

  const clearAll = () => {
    setSkills([]);
    setGenres([]);
    setCity("");
    setAvailability([]);
    setGoals([]);
    setQ("");
  };

  const filterPanel = (
    <div className="flex flex-col gap-6">
      <FilterGroup title="Skill">
        <div className="flex flex-wrap gap-1.5">
          {SKILLS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggle(s, skills, setSkills)}
              className={`chip ${skills.includes(s) ? "chip-active" : ""}`}
            >
              {s}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Genre">
        <div className="flex flex-wrap gap-1.5">
          {GENRES.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => toggle(g, genres, setGenres)}
              className={`chip ${genres.includes(g) ? "chip-active" : ""}`}
            >
              {g}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="City">
        <select
          className="field"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        >
          <option value="">All cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </FilterGroup>

      <FilterGroup title="Availability">
        <div className="flex flex-col gap-1.5">
          {AVAILABILITY.map((a) => (
            <CheckRow
              key={a.value}
              label={a.label}
              checked={availability.includes(a.value)}
              onChange={() => toggle(a.value, availability, setAvailability)}
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Collaboration goal">
        <div className="flex flex-col gap-1.5">
          {GOALS.map((g) => (
            <CheckRow
              key={g.value}
              label={g.label}
              checked={goals.includes(g.value)}
              onChange={() => toggle(g.value, goals, setGoals)}
            />
          ))}
        </div>
      </FilterGroup>

      <button
        type="button"
        onClick={clearAll}
        className="btn-ghost rounded-xl py-2 text-sm text-white"
      >
        Clear all filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {welcome && (
        <div className="pop mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-mint/35 bg-mint/8 px-4 py-3">
          <span className="text-lg">🎉</span>
          <p className="flex-1 text-sm text-white/90">
            <b className="text-mint">Profile created.</b> You&apos;re signed in
            and live in the directory — start inviting collaborators.
          </p>
        </div>
      )}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Discover collaborators
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {musicians.length} musicians across India · filter by what you
          actually need
        </p>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <span className="absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-faint">
            🔎
          </span>
          <input
            className="field pl-10"
            placeholder="Search name, bio, genre — try “lo-fi” or “tabla”"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          className="field sm:w-48"
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setFiltersOpen((v) => !v)}
          className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-medium text-white lg:hidden"
        >
          Filters{activeCount > 0 ? ` · ${activeCount}` : ""}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="card sticky top-20 p-5">{filterPanel}</div>
        </aside>

        {filtersOpen && (
          <div className="card pop p-5 lg:hidden">{filterPanel}</div>
        )}

        <section>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm text-muted">
              <span className="font-semibold text-white">{results.length}</span>{" "}
              {results.length === 1 ? "match" : "matches"}
            </p>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs text-accent-soft hover:underline"
              >
                Reset {activeCount} filter{activeCount > 1 ? "s" : ""}
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <EmptyState
              icon="🎧"
              title="No one matches that yet"
              body="Try loosening a filter or two — the network is still growing in some cities."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((m, i) => (
                <MusicianCard key={m.id} m={m} index={i} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-2.5 text-xs font-semibold tracking-[0.14em] text-faint uppercase">
        {title}
      </h3>
      {children}
    </div>
  );
}

function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="flex items-center gap-2.5 rounded-lg px-1 py-1 text-left text-[13px] text-white/85 transition hover:bg-white/5"
    >
      <span
        className={`grid h-4 w-4 place-items-center rounded-[5px] border text-[10px] transition ${
          checked
            ? "border-accent bg-accent text-ink"
            : "border-line bg-transparent text-transparent"
        }`}
      >
        ✓
      </span>
      {label}
    </button>
  );
}
