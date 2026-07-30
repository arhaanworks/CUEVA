"use client";

import Link from "next/link";
import { useState } from "react";

import InviteModal from "@/components/InviteModal";
import type { MusicianDTO } from "@/lib/dto";

export default function ProfileActions({
  target,
  isSelf,
  existingStatus,
}: {
  target: MusicianDTO;
  isSelf: boolean;
  existingStatus: string | null;
}) {
  const [open, setOpen] = useState(false);

  if (isSelf) {
    return (
      <Link
        href="/settings"
        className="btn-ghost w-full rounded-2xl px-6 py-3 text-center text-[15px] font-medium text-white sm:w-auto"
      >
        Edit my profile
      </Link>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-primary w-full rounded-2xl px-7 py-3 text-[15px] sm:w-auto"
      >
        Invite to Collaborate
      </button>
      {existingStatus && (
        <p className="text-center text-[11px] text-faint sm:text-left">
          You already sent an invite ·{" "}
          <Link href="/invites" className="text-accent-soft hover:underline">
            {existingStatus}
          </Link>
        </p>
      )}
      <InviteModal
        target={target}
        open={open}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
