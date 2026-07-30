import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const musicians = pgTable(
  "musicians",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    password: text("password").notNull().default(""),
    phone: text("phone").notNull().default(""),
    city: text("city").notNull().default("Mumbai"),
    skill: text("skill").notNull().default("Producer"),
    genres: jsonb("genres").$type<string[]>().notNull().default([]),
    links: jsonb("links").$type<string[]>().notNull().default([]),
    availability: text("availability").notNull().default("open-collab"),
    goal: text("goal").notNull().default("both"),
    bio: text("bio").notNull().default(""),
    photo: text("photo"),
    rating: real("rating").notNull().default(0),
    reviewCount: integer("review_count").notNull().default(0),
    isDemoUser: boolean("is_demo_user").notNull().default(false),
    lastActiveAt: timestamp("last_active_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("musicians_skill_idx").on(table.skill)],
);

export const invites = pgTable(
  "invites",
  {
    id: text("id").primaryKey(),
    fromId: text("from_id").notNull(),
    toId: text("to_id").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    timeline: text("timeline").notNull().default(""),
    paid: boolean("paid").notNull().default(false),
    budget: text("budget").notNull().default(""),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
  },
  (table) => [index("invites_to_idx").on(table.toId)],
);

export const reviews = pgTable("reviews", {
  id: text("id").primaryKey(),
  musicianId: text("musician_id").notNull(),
  author: text("author").notNull(),
  authorRole: text("author_role").notNull().default(""),
  rating: real("rating").notNull().default(5),
  comment: text("comment").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Musician = typeof musicians.$inferSelect;
export type NewMusician = typeof musicians.$inferInsert;
export type Invite = typeof invites.$inferSelect;
export type NewInvite = typeof invites.$inferInsert;
export type Review = typeof reviews.$inferSelect;
