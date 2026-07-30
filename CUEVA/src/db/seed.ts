import { sql } from "drizzle-orm";

import { db } from "@/db";
import { invites, musicians, reviews } from "@/db/schema";
import { SEED_INVITES, SEED_MUSICIANS, SEED_REVIEWS } from "@/lib/seed-data";

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

let seedPromise: Promise<void> | null = null;

async function runSeed(): Promise<void> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(musicians);

  if ((row?.count ?? 0) > 0) return;

  const now = Date.now();

  await db
    .insert(musicians)
    .values(
      SEED_MUSICIANS.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        password: m.password ?? "cueva123",
        phone: m.phone,
        city: m.city,
        skill: m.skill,
        genres: m.genres,
        links: m.links,
        availability: m.availability,
        goal: m.goal,
        bio: m.bio,
        photo: null,
        rating: m.rating,
        reviewCount: m.reviewCount,
        isDemoUser: m.isDemoUser ?? false,
        lastActiveAt: new Date(now - m.activeMinsAgo * MIN),
        createdAt: new Date(now - m.joinedDaysAgo * DAY),
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(reviews)
    .values(
      SEED_REVIEWS.map((r) => ({
        id: r.id,
        musicianId: r.musicianId,
        author: r.author,
        authorRole: r.authorRole,
        rating: r.rating,
        comment: r.comment,
        createdAt: new Date(now - r.daysAgo * DAY),
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(invites)
    .values(
      SEED_INVITES.map((i) => ({
        id: i.id,
        fromId: i.fromId,
        toId: i.toId,
        title: i.title,
        description: i.description,
        timeline: i.timeline,
        paid: i.paid,
        budget: i.budget,
        status: i.status,
        createdAt: new Date(now - i.hoursAgo * HOUR),
        respondedAt:
          i.status === "pending" ? null : new Date(now - (i.hoursAgo - 2) * HOUR),
      })),
    )
    .onConflictDoNothing();
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}
