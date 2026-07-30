import { cookies } from "next/headers";
import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { musicians } from "@/db/schema";
import { toMusicianDTO } from "@/lib/dto";
import { SESSION_COOKIE } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await ensureSeeded();
  const body = (await request.json()) as {
    email?: string;
    password?: string;
  };

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!email || !password) {
    return Response.json(
      { error: "Email and password are required" },
      { status: 400 },
    );
  }

  const [found] = await db
    .select()
    .from(musicians)
    .where(eq(musicians.email, email))
    .limit(1);

  if (!found || found.password !== password) {
    return Response.json(
      { error: "Invalid email or password" },
      { status: 401 },
    );
  }

  await db
    .update(musicians)
    .set({ lastActiveAt: new Date() })
    .where(eq(musicians.id, found.id));

  const store = await cookies();
  store.set(SESSION_COOKIE, found.id, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });

  return Response.json({ musician: toMusicianDTO(found) });
}

export async function GET() {
  await ensureSeeded();
  // lightweight list of demo emails for the prototype login picker
  const rows = await db
    .select({
      id: musicians.id,
      name: musicians.name,
      email: musicians.email,
      skill: musicians.skill,
      city: musicians.city,
      isDemoUser: musicians.isDemoUser,
    })
    .from(musicians)
    .orderBy(sql`${musicians.isDemoUser} desc, ${musicians.name} asc`)
    .limit(8);

  return Response.json({ accounts: rows });
}
