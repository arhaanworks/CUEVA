"use client";

import { useRef, useState } from "react";

import { Avatar, Field } from "@/components/ui";
import {
  AVAILABILITY,
  BIO_LIMIT,
  CITIES,
  GENRES,
  GOALS,
  SKILLS,
} from "@/lib/constants";
import { fileToAvatarDataUrl } from "@/lib/image";

export type ProfileDraft = {
  name: string;
  email: string;
  password: string;
  phone: string;
  city: string;
  skill: string;
  genres: string[];
  links: string[];
  availability: string;
  goal: string;
  bio: string;
  photo: string | null;
};

export const EMPTY_DRAFT: ProfileDraft = {
  name: "",
  email: "",
  password: "",
  phone: "",
  city: "Mumbai",
  skill: "Producer",
  genres: [],
  links: ["", "", ""],
  availability: "open-collab",
  goal: "both",
  bio: "",
  photo: null,
};

const SKILL_ICON: Record<string, string> = {
  Producer: "🎛️",
  Vocalist: "🎤",
  Lyricist: "✍️",
  "Session Musician": "🎸",
  "Sound Engineer": "🎚️",
  Composer: "🎼",
};

type Setter = (patch: Partial<ProfileDraft>) => void;

export function BasicsFields({
  draft,
  set,
  locked = false,
  showPassword = true,
}: {
  draft: ProfileDraft;
  set: Setter;
  locked?: boolean;
  showPassword?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      {locked && (
        <p className="rounded-xl border border-accent/30 bg-accent/8 px-3 py-2 text-xs text-accent-soft">
          Account details locked from signup. You can still tweak city & phone.
        </p>
      )}
      <Field label="Your name / artist name">
        <input
          className="field"
          placeholder="e.g. Ira Menon"
          value={draft.name}
          disabled={locked}
          onChange={(e) => set({ name: e.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email">
          <input
            className="field"
            type="email"
            placeholder="you@email.com"
            value={draft.email}
            disabled={locked}
            onChange={(e) => set({ email: e.target.value })}
          />
        </Field>
        <Field label="Phone (WhatsApp)">
          <input
            className="field"
            placeholder="+91 98765 43210"
            value={draft.phone}
            onChange={(e) => set({ phone: e.target.value })}
          />
        </Field>
      </div>
      {!locked && showPassword && (
        <Field label="Password">
          <input
            className="field"
            type="password"
            placeholder="Min. 6 characters"
            value={draft.password}
            onChange={(e) => set({ password: e.target.value })}
            minLength={6}
          />
        </Field>
      )}
      <Field label="City">
        <select
          className="field"
          value={draft.city}
          onChange={(e) => set({ city: e.target.value })}
        >
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>
    </div>
  );
}

export function SkillFields({
  draft,
  set,
}: {
  draft: ProfileDraft;
  set: Setter;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {SKILLS.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => set({ skill: s })}
          className={`card flex flex-col items-start gap-2 p-3.5 text-left transition ${
            draft.skill === s
              ? "border-accent bg-accent/10 shadow-[0_0_0_3px_rgba(139,92,246,0.15)]"
              : "hover:border-accent/40"
          }`}
        >
          <span className="text-xl">{SKILL_ICON[s]}</span>
          <span className="text-[13px] font-medium text-white">{s}</span>
        </button>
      ))}
    </div>
  );
}

export function GenreFields({
  draft,
  set,
}: {
  draft: ProfileDraft;
  set: Setter;
}) {
  const toggle = (g: string) => {
    const has = draft.genres.includes(g);
    if (!has && draft.genres.length >= 5) return;
    set({
      genres: has ? draft.genres.filter((x) => x !== g) : [...draft.genres, g],
    });
  };
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {GENRES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => toggle(g)}
            className={`rounded-xl border px-3.5 py-2 text-sm transition ${
              draft.genres.includes(g)
                ? "border-accent bg-accent/15 text-white"
                : "border-line bg-surface-2/50 text-muted hover:border-accent/40 hover:text-white"
            }`}
          >
            {g}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-faint">
        {draft.genres.length}/5 selected — pick the ones you actually release in.
      </p>
    </div>
  );
}

export function LinkFields({
  draft,
  set,
}: {
  draft: ProfileDraft;
  set: Setter;
}) {
  const update = (i: number, value: string) => {
    const next = [...draft.links];
    next[i] = value;
    set({ links: next });
  };
  const placeholders = [
    "https://youtube.com/watch?v=…",
    "https://soundcloud.com/you/track",
    "https://instagram.com/yourhandle",
  ];
  return (
    <div className="flex flex-col gap-3">
      {[0, 1, 2].map((i) => (
        <Field key={i} label={`Link ${i + 1}`}>
          <input
            className="field"
            placeholder={placeholders[i]}
            value={draft.links[i] ?? ""}
            onChange={(e) => update(i, e.target.value)}
          />
        </Field>
      ))}
      <p className="text-xs text-faint">
        YouTube links show a preview thumbnail on your profile.
      </p>
    </div>
  );
}

export function StatusFields({
  draft,
  set,
}: {
  draft: ProfileDraft;
  set: Setter;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2 text-xs font-medium text-muted">Availability status</p>
        <div className="flex flex-col gap-2">
          {AVAILABILITY.map((a) => (
            <OptionRow
              key={a.value}
              active={draft.availability === a.value}
              onClick={() => set({ availability: a.value })}
              title={a.label}
              sub={
                a.value === "open-collab"
                  ? "Shown as green — you're taking new projects"
                  : a.value === "open-paid"
                    ? "You'll surface in paid-work filters"
                    : "Hidden from most searches until you switch back"
              }
            />
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium text-muted">Collaboration goal</p>
        <div className="flex flex-col gap-2">
          {GOALS.map((g) => (
            <OptionRow
              key={g.value}
              active={draft.goal === g.value}
              onClick={() => set({ goal: g.value })}
              title={g.label}
              sub={
                g.value === "fun"
                  ? "Exposure, credits, portfolio pieces"
                  : g.value === "paid"
                    ? "Only show me briefs with a budget"
                    : "Depends on the project"
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function BioPhotoFields({
  draft,
  set,
}: {
  draft: ProfileDraft;
  set: Setter;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const onFile = async (file?: File) => {
    if (!file) return;
    try {
      const url = await fileToAvatarDataUrl(file);
      set({ photo: url });
      setError("");
    } catch {
      setError("That image didn't work — try a JPG or PNG.");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <Avatar name={draft.name || "New Artist"} photo={draft.photo} size={72} />
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="btn-ghost rounded-xl px-4 py-2 text-sm font-medium text-white"
          >
            {draft.photo ? "Change photo" : "Upload profile photo"}
          </button>
          {draft.photo && (
            <button
              type="button"
              onClick={() => set({ photo: null })}
              className="text-left text-xs text-faint hover:text-hot"
            >
              Remove photo
            </button>
          )}
          {!draft.photo && (
            <p className="text-[11px] text-faint">
              Optional — we&apos;ll use a gradient monogram otherwise.
            </p>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
      </div>
      {error && <p className="text-xs text-hot">{error}</p>}

      <Field
        label="One-line bio"
        hint={
          <span
            className={
              draft.bio.length > BIO_LIMIT - 20 ? "text-amber" : "text-faint"
            }
          >
            {draft.bio.length}/{BIO_LIMIT}
          </span>
        }
      >
        <textarea
          className="field min-h-20 resize-none"
          maxLength={BIO_LIMIT}
          placeholder="Lo-fi producer making tape-warm beats out of Indiranagar."
          value={draft.bio}
          onChange={(e) => set({ bio: e.target.value })}
        />
      </Field>
    </div>
  );
}

function OptionRow({
  active,
  onClick,
  title,
  sub,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  sub: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`card flex items-start gap-3 p-3.5 text-left transition ${
        active ? "border-accent bg-accent/10" : "hover:border-accent/40"
      }`}
    >
      <span
        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
          active ? "border-accent" : "border-line"
        }`}
      >
        {active && <span className="h-2 w-2 rounded-full bg-accent" />}
      </span>
      <span>
        <span className="block text-[13px] font-medium text-white">{title}</span>
        <span className="block text-[11px] text-faint">{sub}</span>
      </span>
    </button>
  );
}
