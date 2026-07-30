"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Avatar, EmptyState, StatusPill } from "@/components/ui";
import { timeAgo } from "@/lib/constants";
import type { InviteDTO, MusicianDTO } from "@/lib/dto";

export default function InvitesClient({
  sent,
  received,
  user,
}: {
  sent: InviteDTO[];
  received: InviteDTO[];
  user: MusicianDTO | null;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"received" | "sent">("received");
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const statusOf = (invite: InviteDTO) => overrides[invite.id] ?? invite.status;

  const respond = async (id: string, status: "accepted" | "declined") => {
    setBusyId(id);
    setOverrides((prev) => ({ ...prev, [id]: status }));
    try {
      await fetch(`/api/invites/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const list = tab === "received" ? received : sent;
  const pendingCount = received.filter((i) => statusOf(i) === "pending").length;
  const acceptedCount = [...received, ...sent].filter(
    (i) => statusOf(i) === "accepted",
  ).length;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            My invites
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Signed in as{" "}
            <span className="font-medium text-white">
              {user?.name ?? "Guest"}
            </span>{" "}
            · {pendingCount} awaiting your reply · {acceptedCount} accepted
          </p>
        </div>
        <Link
          href="/discover"
          className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-medium text-white"
        >
          Find collaborators →
        </Link>
      </div>

      <div className="mb-5 inline-flex rounded-xl border border-line bg-ink-2 p-1">
        {(
          [
            { key: "received", label: `Received (${received.length})` },
            { key: "sent", label: `Sent (${sent.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === t.key
                ? "bg-accent text-ink"
                : "text-muted hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={tab === "received" ? "📥" : "📤"}
          title={
            tab === "received" ? "No invites yet" : "You haven't invited anyone"
          }
          body={
            tab === "received"
              ? "Keep your profile active and your portfolio fresh — invites land here."
              : "Browse the directory and send a structured invite. It takes a minute."
          }
          action={{ href: "/discover", label: "Browse talent" }}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {list.map((invite, i) => {
            const status = statusOf(invite);
            const person = invite.counterpart;
            return (
              <article
                key={invite.id}
                className="card rise p-4 sm:p-5"
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              >
                <div className="flex flex-wrap items-start gap-3">
                  {person ? (
                    <Link href={`/musician/${person.id}`}>
                      <Avatar name={person.name} photo={person.photo} size={44} />
                    </Link>
                  ) : (
                    <Avatar name="Unknown" size={44} />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] tracking-wide text-faint uppercase">
                      {tab === "received" ? "From" : "To"}
                    </p>
                    <Link
                      href={person ? `/musician/${person.id}` : "/discover"}
                      className="text-sm font-semibold text-white hover:text-accent-soft"
                    >
                      {person?.name ?? "Unknown artist"}
                    </Link>
                    <p className="truncate text-xs text-muted">
                      {person ? `${person.skill} · ${person.city}` : ""} ·{" "}
                      {timeAgo(invite.createdAt)}
                    </p>
                  </div>

                  <StatusPill status={status} />
                </div>

                <h3 className="mt-4 text-[15px] font-semibold text-white">
                  {invite.title}
                </h3>
                {invite.description && (
                  <p className="mt-1.5 text-[13px] leading-5 text-white/75">
                    {invite.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="chip">🗓 {invite.timeline}</span>
                  <span className="chip">
                    {invite.paid
                      ? `💰 Paid${invite.budget ? ` · ${invite.budget}` : ""}`
                      : "✦ Unpaid / revenue share"}
                  </span>
                </div>

                {status === "accepted" && person && (
                  <div className="mt-4 rounded-xl border border-mint/35 bg-mint/8 p-3.5">
                    <p className="text-[13px] font-semibold text-mint">
                      Collab accepted — connect directly
                    </p>
                    <p className="mt-1 text-[13px] text-white/85">
                      {person.email}
                      {person.phone ? ` · ${person.phone}` : ""}
                    </p>
                    <p className="mt-1 text-[11px] text-faint">
                      Take it to WhatsApp or email and lock the timeline.
                    </p>
                  </div>
                )}

                {status === "declined" && (
                  <p className="mt-4 rounded-xl border border-line bg-white/3 px-3.5 py-2.5 text-[12px] text-faint">
                    {tab === "received"
                      ? "You declined this invite."
                      : "This invite was declined — try another collaborator with a similar sound."}
                  </p>
                )}

                {tab === "received" && status === "pending" && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-line-soft pt-4">
                    <button
                      type="button"
                      disabled={busyId === invite.id}
                      onClick={() => void respond(invite.id, "accepted")}
                      className="btn-primary rounded-xl px-5 py-2.5 text-sm disabled:opacity-60"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      disabled={busyId === invite.id}
                      onClick={() => void respond(invite.id, "declined")}
                      className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
                    >
                      Decline
                    </button>
                  </div>
                )}

                {tab === "sent" && status === "pending" && (
                  <p className="mt-4 border-t border-line-soft pt-3 text-[12px] text-faint">
                    Waiting on {person?.name.split(" ")[0] ?? "them"} — you&apos;ll
                    get their contact details the moment they accept.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
