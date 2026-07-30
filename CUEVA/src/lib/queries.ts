import { and, desc, eq, inArray, or } from "drizzle-orm";

import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { invites, musicians, reviews, type Musician } from "@/db/schema";
import {
  toInviteDTO,
  toMusicianDTO,
  toReviewDTO,
  type InviteDTO,
  type MusicianDTO,
  type ReviewDTO,
} from "@/lib/dto";

export async function listMusicians(): Promise<MusicianDTO[]> {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(musicians)
    .orderBy(desc(musicians.lastActiveAt));
  return rows.map(toMusicianDTO);
}

export async function getMusician(id: string): Promise<MusicianDTO | null> {
  await ensureSeeded();
  const [row] = await db
    .select()
    .from(musicians)
    .where(eq(musicians.id, id))
    .limit(1);
  return row ? toMusicianDTO(row) : null;
}

export async function getReviews(musicianId: string): Promise<ReviewDTO[]> {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(reviews)
    .where(eq(reviews.musicianId, musicianId))
    .orderBy(desc(reviews.createdAt));
  return rows.map(toReviewDTO);
}

export async function getStats(): Promise<{
  musicians: number;
  collabs: number;
  cities: number;
}> {
  const all = await listMusicians();
  const accepted = await db
    .select()
    .from(invites)
    .where(eq(invites.status, "accepted"));
  return {
    musicians: all.length,
    collabs: accepted.length,
    cities: new Set(all.map((m) => m.city)).size,
  };
}

export async function getInboxes(userId: string): Promise<{
  sent: InviteDTO[];
  received: InviteDTO[];
}> {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(invites)
    .where(or(eq(invites.fromId, userId), eq(invites.toId, userId)))
    .orderBy(desc(invites.createdAt));

  const ids = Array.from(
    new Set(rows.flatMap((r) => [r.fromId, r.toId]).filter((id) => id !== userId)),
  );

  const people: Musician[] = ids.length
    ? await db.select().from(musicians).where(inArray(musicians.id, ids))
    : [];
  const byId = new Map(people.map((p) => [p.id, p]));

  const sent = rows
    .filter((r) => r.fromId === userId)
    .map((r) => toInviteDTO(r, byId.get(r.toId) ?? null, "sent"));
  const received = rows
    .filter((r) => r.toId === userId)
    .map((r) => toInviteDTO(r, byId.get(r.fromId) ?? null, "received"));

  return { sent, received };
}

export async function respondToInvite(
  id: string,
  userId: string,
  status: "accepted" | "declined",
): Promise<boolean> {
  const updated = await db
    .update(invites)
    .set({ status, respondedAt: new Date() })
    .where(and(eq(invites.id, id), eq(invites.toId, userId)))
    .returning({ id: invites.id });
  return updated.length > 0;
}
