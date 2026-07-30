import { eq } from "drizzle-orm";

import { db } from "@/db";
import { musicians } from "@/db/schema";
import { toMusicianDTO } from "@/lib/dto";
import { getMusician } from "@/lib/queries";
import { AVAILABILITY, BIO_LIMIT, GOALS, SKILLS } from "@/lib/constants";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  const { id } = await params;
  const musician = await getMusician(id);
  if (!musician) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json({ musician });
}

export async function PATCH(request: Request, { params }: Ctx) {
  const { id } = await params;
  const body = (await request.json()) as Record<string, unknown>;

  const patch: Record<string, unknown> = { lastActiveAt: new Date() };

  if (typeof body.name === "string" && body.name.trim().length > 1) {
    patch.name = body.name.trim();
  }
  if (typeof body.email === "string") patch.email = body.email.trim();
  if (typeof body.phone === "string") patch.phone = body.phone.trim();
  if (typeof body.city === "string" && body.city.trim()) {
    patch.city = body.city.trim();
  }
  if (SKILLS.includes(body.skill as (typeof SKILLS)[number])) {
    patch.skill = body.skill;
  }
  if (Array.isArray(body.genres)) {
    patch.genres = (body.genres as string[]).slice(0, 8).map(String);
  }
  if (Array.isArray(body.links)) {
    patch.links = (body.links as string[])
      .map((l) => String(l).trim())
      .filter(Boolean)
      .slice(0, 3);
  }
  if (AVAILABILITY.some((a) => a.value === body.availability)) {
    patch.availability = body.availability;
  }
  if (GOALS.some((g) => g.value === body.goal)) patch.goal = body.goal;
  if (typeof body.bio === "string") {
    patch.bio = body.bio.trim().slice(0, BIO_LIMIT);
  }
  if (typeof body.photo === "string" && body.photo.startsWith("data:image")) {
    patch.photo = body.photo.slice(0, 900_000);
  }
  if (body.photo === null) patch.photo = null;

  const [updated] = await db
    .update(musicians)
    .set(patch)
    .where(eq(musicians.id, id))
    .returning();

  if (!updated) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json({ musician: toMusicianDTO(updated) });
}
