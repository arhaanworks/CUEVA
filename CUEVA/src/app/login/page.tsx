import LoginClient from "./LoginClient";
import { ensureSeeded } from "@/db/seed";
import { db } from "@/db";
import { musicians } from "@/db/schema";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Log in · Cueva",
};

export default async function LoginPage() {
  await ensureSeeded();
  const accounts = await db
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

  return <LoginClient accounts={accounts} />;
}
