import { cookies } from "next/headers";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { musicians, type Musician } from "@/db/schema";
import { DEMO_USER_ID } from "@/lib/seed-data";

export const SESSION_COOKIE = "cueva_uid";

export async function getCurrentUserId(): Promise<string> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? DEMO_USER_ID;
}

export async function getCurrentUser(): Promise<Musician | null> {
  await ensureSeeded();
  const id = await getCurrentUserId();
  const [found] = await db
    .select()
    .from(musicians)
    .where(eq(musicians.id, id))
    .limit(1);
  if (found) return found;

  const [fallback] = await db
    .select()
    .from(musicians)
    .where(eq(musicians.id, DEMO_USER_ID))
    .limit(1);
  return fallback ?? null;
}
