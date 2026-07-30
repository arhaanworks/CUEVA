import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import AppShell from "@/components/AppShell";
import { getInboxes } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";
import { toMusicianDTO } from "@/lib/dto";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cueva — Find your next collaborator",
  description:
    "Cueva is where independent Indian musicians find producers, vocalists, lyricists and session artists to make music with.",
};

export const viewport: Viewport = {
  themeColor: "#08070c",
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  let user = null;
  let pending = 0;

  try {
    const current = await getCurrentUser();
    if (current) {
      user = toMusicianDTO(current);
      const { received } = await getInboxes(current.id);
      pending = received.filter((i) => i.status === "pending").length;
    }
  } catch {
    user = null;
  }

  return (
    <html lang="en">
      <body className="bg-ink text-white antialiased">
        <AppShell user={user} pending={pending}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
