import Link from "next/link";

import type { MusicianDTO } from "@/lib/dto";
import { timeAgo } from "@/lib/constants";
import { Avatar, AvailabilityBadge, Stars } from "@/components/ui";

export default function MusicianCard({
  m,
  index = 0,
}: {
  m: MusicianDTO;
  index?: number;
}) {
  return (
    <Link
      href={`/musician/${m.id}`}
      className="card card-hover rise group flex flex-col gap-3 p-4"
      style={{ animationDelay: `${Math.min(index, 12) * 28}ms` }}
    >
      <div className="flex items-start gap-3">
        <Avatar name={m.name} photo={m.photo} size={52} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-[15px] font-semibold text-white group-hover:text-accent-soft">
              {m.name}
            </h3>
            {m.isDemoUser && (
              <span className="rounded bg-accent/20 px-1.5 py-px text-[10px] font-semibold text-accent-soft">
                YOU
              </span>
            )}
          </div>
          <p className="truncate text-xs text-muted">
            {m.skill} · {m.city}
          </p>
          <div className="mt-1.5">
            <Stars rating={m.rating} count={m.reviewCount} size={12} />
          </div>
        </div>
      </div>

      <p className="line-clamp-2 min-h-[2.5rem] text-[13px] leading-5 text-white/70">
        {m.bio}
      </p>

      <div className="flex flex-wrap gap-1.5">
        {m.genres.slice(0, 3).map((g) => (
          <span key={g} className="chip">
            {g}
          </span>
        ))}
        {m.genres.length > 3 && (
          <span className="chip">+{m.genres.length - 3}</span>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-line-soft pt-3">
        <AvailabilityBadge value={m.availability} />
        <span className="text-[11px] text-faint">
          active {timeAgo(m.lastActiveAt)}
        </span>
      </div>
    </Link>
  );
}
