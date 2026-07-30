import SettingsClient from "./SettingsClient";
import { EmptyState } from "@/components/ui";
import { toMusicianDTO } from "@/lib/dto";
import { getReviews } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My profile · Cueva",
};

export default async function SettingsPage() {
  const current = await getCurrentUser();

  if (!current) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
        <EmptyState
          icon="🎚️"
          title="No profile yet"
          body="Create your musician profile to appear in Discover and receive collab invites."
          action={{ href: "/login", label: "Log in / create profile" }}
        />
      </div>
    );
  }

  const user = toMusicianDTO(current);
  const reviews = await getReviews(user.id);

  return <SettingsClient user={user} reviews={reviews} />;
}
