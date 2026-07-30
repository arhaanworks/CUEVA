import { cookies } from "next/headers";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { musicians } from "@/db/schema";
import { toMusicianDTO } from "@/lib/dto";
import { listMusicians } from "@/lib/queries";
import { SESSION_COOKIE } from "@/lib/session";
import { AVAILABILITY, BIO_LIMIT, GOALS, SKILLS } from "@/lib/constants";

export const dynamic = "force-dynamic";

function slugId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 28);
  return `m-${base || "artist"}-${Math.random().toString(36).slice(2, 7)}`;
}

export async function GET() {
  const data = await listMusicians();
  return Response.json({ musicians: data });
}

export async function POST(request: Request) {
  await ensureSeeded();
  const body = (await request.json()) as Record<string, unknown>;

  const name = String(body.name ?? "").trim();
  if (name.length < 2) {
    return Response.json({ error: "Name is required" }, { status: 400 });
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return Response.json({ error: "A valid email is required" }, { status: 400 });
  }

  const password = String(body.password ?? "").trim();
  if (password.length < 6) {
    return Response.json(
      { error: "Password must be at least 6 characters" },
      { status: 400 },
    );
  }

  const skill = SKILLS.includes(body.skill as (typeof SKILLS)[number])
    ? String(body.skill)
    : "Producer";
  const availability = AVAILABILITY.some((a) => a.value === body.availability)
    ? String(body.availability)
    : "open-collab";
  const goal = GOALS.some((g) => g.value === body.goal)
    ? String(body.goal)
    : "both";

  const photo =
    typeof body.photo === "string" && body.photo.startsWith("data:image")
      ? body.photo.slice(0, 900_000)
      : null;

  const existing = await db
    .select({ id: musicians.id })
    .from(musicians)
    .where(eq(musicians.email, email))
    .limit(1);
  if (existing.length > 0) {
    return Response.json(
      { error: "An account with that email already exists. Log in instead." },
      { status: 409 },
    );
  }

  const id = slugId(name);

  const [created] = await db
    .insert(musicians)
    .values({
      id,
      name,
      email,
      password,
      phone: String(body.phone ?? "").trim(),
      city: String(body.city ?? "Mumbai").trim() || "Mumbai",
      skill,
      genres: Array.isArray(body.genres)
        ? (body.genres as string[]).slice(0, 8).map(String)
        : [],
      links: Array.isArray(body.links)
        ? (body.links as string[])
            .map((l) => String(l).trim())
            .filter(Boolean)
            .slice(0, 3)
        : [],
      availability,
      goal,
      bio: String(body.bio ?? "")
        .trim()
        .slice(0, BIO_LIMIT),
      photo,
      rating: 0,
      reviewCount: 0,
      lastActiveAt: new Date(),
      createdAt: new Date(),
    })
    .returning();

  const store = await cookies();
  store.set(SESSION_COOKIE, id, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });

  return Response.json({ musician: toMusicianDTO(created) }, { status: 201 });
}
