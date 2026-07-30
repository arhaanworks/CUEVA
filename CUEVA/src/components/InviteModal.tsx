"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Avatar, Field } from "@/components/ui";
import { INVITE_DESC_LIMIT, TIMELINES } from "@/lib/constants";
import type { MusicianDTO } from "@/lib/dto";

export default function InviteModal({
  target,
  open,
  onClose,
}: {
  target: MusicianDTO;
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeline, setTimeline] = useState<string>(TIMELINES[1]);
  const [paid, setPaid] = useState(true);
  const [budget, setBudget] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Give the project a title so they know what this is.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toId: target.id,
          title,
          description,
          timeline,
          paid,
          budget,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not send invite");
      setSent(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="fadein absolute inset-0 bg-ink/80 backdrop-blur-sm"
      />
      <div className="pop relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 sm:max-w-lg sm:rounded-3xl sm:p-6">
        {sent ? (
          <div className="py-6 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-mint/15 text-2xl">
              ✅
            </div>
            <h2 className="mt-4 text-lg font-semibold text-white">
              Invite sent to {target.name.split(" ")[0]}
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
              You&apos;ll see it under <b className="text-white">Sent</b> in your
              dashboard. Most artists reply within 48 hours.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Link
                href="/invites"
                className="btn-primary rounded-xl px-5 py-2.5 text-sm"
              >
                Go to my invites
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-medium text-white"
              >
                Keep browsing
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="mb-5 flex items-start gap-3">
              <Avatar name={target.name} photo={target.photo} size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-faint">Invite to collaborate</p>
                <h2 className="truncate text-lg font-semibold text-white">
                  {target.name}
                </h2>
                <p className="truncate text-xs text-muted">
                  {target.skill} · {target.city}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-2 py-1 text-muted hover:bg-white/5 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <Field label="Project title">
                <input
                  className="field"
                  placeholder="Lo-fi single — need a Hindi topline"
                  value={title}
                  maxLength={90}
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus
                />
              </Field>

              <Field
                label="Brief description"
                hint={
                  <span
                    className={
                      description.length > INVITE_DESC_LIMIT - 20
                        ? "text-amber"
                        : "text-faint"
                    }
                  >
                    {description.length}/{INVITE_DESC_LIMIT}
                  </span>
                }
              >
                <textarea
                  className="field min-h-24 resize-none"
                  placeholder="What's the track, what do you need from them, and what's already done?"
                  value={description}
                  maxLength={INVITE_DESC_LIMIT}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Field>

              <Field label="Proposed timeline">
                <select
                  className="field"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                >
                  {TIMELINES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-muted">
                  Is this paid?
                </span>
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-ink-2 p-1">
                  {[
                    { v: true, label: "Paid" },
                    { v: false, label: "Unpaid / revenue share" },
                  ].map((opt) => (
                    <button
                      key={String(opt.v)}
                      type="button"
                      onClick={() => setPaid(opt.v)}
                      className={`rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                        paid === opt.v
                          ? "bg-accent text-ink"
                          : "text-muted hover:text-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {paid && (
                <div className="pop">
                  <Field label="Budget (₹)">
                    <input
                      className="field"
                      placeholder="e.g. 12,000 or 8k–15k"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                    />
                  </Field>
                </div>
              )}

              {error && (
                <p className="rounded-xl border border-hot/40 bg-hot/10 px-3 py-2 text-xs text-hot">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-primary mt-1 w-full rounded-xl py-3 text-[15px] disabled:opacity-60"
              >
                {busy ? "Sending…" : "Send Invite"}
              </button>
              <p className="text-center text-[11px] text-faint">
                Contact details are shared only after they accept.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
