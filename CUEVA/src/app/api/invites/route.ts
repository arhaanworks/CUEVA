import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { invites } from "@/db/schema";
import { INVITE_DESC_LIMIT } from "@/lib/constants";
import { getInboxes, getMusician } from "@/lib/queries";
import { getCurrentUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const userId = await getCurrentUserId();
  const boxes = await getInboxes(userId);
  return Response.json(boxes);
}

export async function POST(request: Request) {
  await ensureSeeded();
  const userId = await getCurrentUserId();
  const body = (await request.json()) as Record<string, unknown>;

  const toId = String(body.toId ?? "");
  const title = String(body.title ?? "").trim();

  if (!toId || !title) {
    return Response.json(
      { error: "Project title and recipient are required" },
      { status: 400 },
    );
  }
  if (toId === userId) {
    return Response.json(
      { error: "You cannot invite yourself" },
      { status: 400 },
    );
  }

  const recipient = await getMusician(toId);
  if (!recipient) {
    return Response.json({ error: "Musician not found" }, { status: 404 });
  }

  const paid = Boolean(body.paid);

  const [created] = await db
    .insert(invites)
    .values({
      id: `i-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      fromId: userId,
      toId,
      title: title.slice(0, 90),
      description: String(body.description ?? "")
        .trim()
        .slice(0, INVITE_DESC_LIMIT),
      timeline: String(body.timeline ?? "Flexible"),
      paid,
      budget: paid ? String(body.budget ?? "").trim() : "",
      status: "pending",
      createdAt: new Date(),
    })
    .returning();

  return Response.json({ invite: created }, { status: 201 });
}
