import { respondToInvite } from "@/lib/queries";
import { getCurrentUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const { id } = await params;
  const userId = await getCurrentUserId();
  const body = (await request.json()) as { status?: string };

  if (body.status !== "accepted" && body.status !== "declined") {
    return Response.json({ error: "Invalid status" }, { status: 400 });
  }

  const ok = await respondToInvite(id, userId, body.status);
  if (!ok) {
    return Response.json(
      { error: "Invite not found for this account" },
      { status: 404 },
    );
  }

  return Response.json({ ok: true, status: body.status });
}
