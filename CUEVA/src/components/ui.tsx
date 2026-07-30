import Link from "next/link";
import type { ReactNode } from "react";

import {
  availabilityShort,
  goalShort,
  gradientFor,
  initialsFor,
} from "@/lib/constants";

export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const text =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg";
  const box = size === "lg" ? "h-10 w-10" : size === "sm" ? "h-7 w-7" : "h-8 w-8";
  return (
    <span className="flex items-center gap-2">
      <span
        className={`${box} grid place-items-center rounded-xl bg-gradient-to-br from-neutral-200 via-accent to-accent-deep text-ink shadow-[0_8px_24px_-10px_rgba(249,115,22,0.75)]`}
      >
        <span className="eq flex h-3.5 items-end gap-[2px] text-ink">
          <span style={{ animationDelay: "0ms" }} />
          <span style={{ animationDelay: "180ms" }} />
          <span style={{ animationDelay: "360ms" }} />
        </span>
      </span>
      <span className={`${text} font-semibold tracking-tight text-white`}>
        Cueva
      </span>
    </span>
  );
}

export function Avatar({
  name,
  photo,
  size = 48,
  ring = true,
}: {
  name: string;
  photo?: string | null;
  size?: number;
  ring?: boolean;
}) {
  const [from, to] = gradientFor(name);
  const ringCls = ring ? "ring-2 ring-white/10" : "";
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photo}
        alt={name}
        width={size}
        height={size}
        className={`shrink-0 rounded-2xl object-cover ${ringCls}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-2xl font-semibold text-white ${ringCls}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, size * 0.34),
        backgroundImage: `linear-gradient(140deg, ${from}, ${to})`,
      }}
    >
      {initialsFor(name)}
    </span>
  );
}

export function AvailabilityBadge({ value }: { value: string }) {
  const map: Record<string, string> = {
    "open-collab": "border-mint/40 bg-mint/12 text-mint",
    "open-paid": "border-amber/40 bg-amber/12 text-amber",
    busy: "border-line bg-white/5 text-faint",
  };
  const dot: Record<string, string> = {
    "open-collab": "bg-mint",
    "open-paid": "bg-amber",
    busy: "bg-faint",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
        map[value] ?? map["open-collab"]
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${dot[value] ?? dot["open-collab"]} ${
          value === "busy" ? "" : "live-dot"
        }`}
      />
      {availabilityShort(value)}
    </span>
  );
}

export function GoalBadge({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-accent/35 bg-accent/12 px-2 py-0.5 text-[11px] font-medium text-accent-soft">
      {value === "paid" ? "₹" : value === "fun" ? "✦" : "◇"} {goalShort(value)}
    </span>
  );
}

export function Stars({
  rating,
  size = 14,
  count,
}: {
  rating: number;
  size?: number;
  count?: number;
}) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex" style={{ fontSize: size, lineHeight: 1 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const fill = Math.max(0, Math.min(1, rating - i));
          return (
            <span key={i} className="relative text-white/15">
              ★
              <span
                className="absolute inset-0 overflow-hidden text-amber"
                style={{ width: `${fill * 100}%` }}
              >
                ★
              </span>
            </span>
          );
        })}
      </span>
      <span className="text-xs font-medium text-white/80">
        {rating.toFixed(1)}
      </span>
      {typeof count === "number" && (
        <span className="text-xs text-faint">({count})</span>
      )}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "border-amber/40 bg-amber/10 text-amber",
    accepted: "border-mint/40 bg-mint/10 text-mint",
    declined: "border-hot/40 bg-hot/10 text-hot",
  };
  const label =
    status === "pending"
      ? "Pending"
      : status === "accepted"
        ? "Accepted"
        : "Declined";
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
        map[status] ?? map.pending
      }`}
    >
      {label}
    </span>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  sub,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {title}
      </h2>
      {sub && <p className="mt-2 max-w-xl text-sm text-muted">{sub}</p>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: string;
  title: string;
  body: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent/12 text-xl">
        {icon}
      </span>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="max-w-sm text-sm text-muted">{body}</p>
      {action && (
        <Link
          href={action.href}
          className="btn-primary mt-2 rounded-xl px-4 py-2 text-sm"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted">
        <span>{label}</span>
        {hint}
      </span>
      {children}
    </label>
  );
}
