"use client";

import { useState } from "react";

type Kind = "youtube" | "soundcloud" | "instagram" | "link";

function parse(url: string): { kind: Kind; id: string | null; label: string } {
  const lower = url.toLowerCase();
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
    const match =
      url.match(/[?&]v=([A-Za-z0-9_-]{6,})/) ??
      url.match(/youtu\.be\/([A-Za-z0-9_-]{6,})/) ??
      url.match(/embed\/([A-Za-z0-9_-]{6,})/);
    return { kind: "youtube", id: match?.[1] ?? null, label: "YouTube" };
  }
  if (lower.includes("soundcloud.com")) {
    return { kind: "soundcloud", id: null, label: "SoundCloud" };
  }
  if (lower.includes("instagram.com")) {
    return { kind: "instagram", id: null, label: "Instagram" };
  }
  return { kind: "link", id: null, label: "Link" };
}

function tail(url: string): string {
  const clean = url.replace(/\/$/, "");
  const parts = clean.split("/");
  const last = parts[parts.length - 1] ?? clean;
  return decodeURIComponent(last).replace(/[?&].*$/, "").replace(/[-_]/g, " ");
}

const THEME: Record<Kind, { grad: string; icon: string }> = {
  youtube: { grad: "from-red-500/25 to-neutral-900/20", icon: "▶" },
  soundcloud: { grad: "from-orange-500/25 to-amber-900/10", icon: "☁" },
  instagram: { grad: "from-neutral-400/20 to-neutral-900/30", icon: "◎" },
  link: { grad: "from-accent/25 to-neutral-900/20", icon: "🔗" },
};

export default function PortfolioCard({ url }: { url: string }) {
  const [broken, setBroken] = useState(false);
  const { kind, id, label } = parse(url);
  const theme = THEME[kind];
  const thumb = kind === "youtube" && id && !broken
    ? `https://img.youtube.com/vi/${id}/hqdefault.jpg`
    : null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="card card-hover group block overflow-hidden"
    >
      <div
        className={`relative grid h-28 place-items-center bg-gradient-to-br ${theme.grad}`}
      >
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb}
            alt={label}
            onError={() => setBroken(true)}
            className="h-full w-full object-cover opacity-85 transition group-hover:opacity-100"
          />
        ) : (
          <div className="eq flex h-10 items-end gap-1 text-white/35">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span key={i} style={{ animationDelay: `${i * 110}ms` }} />
            ))}
          </div>
        )}
        <span className="absolute top-2 left-2 rounded-md bg-ink/75 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white/90 uppercase backdrop-blur">
          {theme.icon} {label}
        </span>
      </div>
      <div className="p-3">
        <p className="truncate text-[13px] font-medium text-white capitalize">
          {tail(url)}
        </p>
        <p className="truncate text-[11px] text-faint">{url}</p>
      </div>
    </a>
  );
}
