import DiscoverClient from "./DiscoverClient";
import { listMusicians } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Discover collaborators · Cueva",
};

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const [musicians, params] = await Promise.all([
    listMusicians(),
    searchParams,
  ]);
  return (
    <DiscoverClient musicians={musicians} welcome={params.welcome === "1"} />
  );
}
