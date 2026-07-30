import type { Invite, Musician, Review } from "@/db/schema";

export type MusicianDTO = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  skill: string;
  genres: string[];
  links: string[];
  availability: string;
  goal: string;
  bio: string;
  photo: string | null;
  rating: number;
  reviewCount: number;
  isDemoUser: boolean;
  lastActiveAt: string;
  createdAt: string;
  hasPassword?: boolean;
};

export type InviteDTO = {
  id: string;
  fromId: string;
  toId: string;
  title: string;
  description: string;
  timeline: string;
  paid: boolean;
  budget: string;
  status: string;
  createdAt: string;
  respondedAt: string | null;
  counterpart: MusicianDTO | null;
  direction: "sent" | "received";
};

export type ReviewDTO = {
  id: string;
  musicianId: string;
  author: string;
  authorRole: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export function toMusicianDTO(m: Musician): MusicianDTO {
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    phone: m.phone,
    city: m.city,
    skill: m.skill,
    genres: Array.isArray(m.genres) ? m.genres : [],
    links: Array.isArray(m.links) ? m.links : [],
    availability: m.availability,
    goal: m.goal,
    bio: m.bio,
    photo: m.photo,
    rating: m.rating,
    reviewCount: m.reviewCount,
    isDemoUser: m.isDemoUser,
    lastActiveAt: m.lastActiveAt.toISOString(),
    createdAt: m.createdAt.toISOString(),
    hasPassword: Boolean(m.password),
  };
}

export function toInviteDTO(
  invite: Invite,
  counterpart: Musician | null,
  direction: "sent" | "received",
): InviteDTO {
  return {
    id: invite.id,
    fromId: invite.fromId,
    toId: invite.toId,
    title: invite.title,
    description: invite.description,
    timeline: invite.timeline,
    paid: invite.paid,
    budget: invite.budget,
    status: invite.status,
    createdAt: invite.createdAt.toISOString(),
    respondedAt: invite.respondedAt ? invite.respondedAt.toISOString() : null,
    counterpart: counterpart ? toMusicianDTO(counterpart) : null,
    direction,
  };
}

export function toReviewDTO(r: Review): ReviewDTO {
  return {
    id: r.id,
    musicianId: r.musicianId,
    author: r.author,
    authorRole: r.authorRole,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
  };
}
