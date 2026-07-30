import InvitesClient from "./InvitesClient";
import { toMusicianDTO } from "@/lib/dto";
import { getInboxes } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My invites · Cueva",
};

export default async function InvitesPage() {
  const current = await getCurrentUser();
  const user = current ? toMusicianDTO(current) : null;
  const { sent, received } = user
    ? await getInboxes(user.id)
    : { sent: [], received: [] };

  return <InvitesClient sent={sent} received={received} user={user} />;
}
