export const SKILLS = [
  "Producer",
  "Vocalist",
  "Lyricist",
  "Session Musician",
  "Sound Engineer",
  "Composer",
] as const;

export const GENRES = [
  "Lo-fi",
  "Hip-Hop",
  "Indie",
  "Classical",
  "Bollywood",
  "EDM",
  "Rock",
  "Folk",
] as const;

export const CITIES = [
  "Mumbai",
  "Delhi NCR",
  "Bengaluru",
  "Chennai",
  "Kolkata",
  "Hyderabad",
  "Pune",
  "Goa",
  "Jaipur",
  "Kochi",
  "Shillong",
  "Chandigarh",
  "Ahmedabad",
  "Indore",
] as const;

export type Skill = (typeof SKILLS)[number];
export type Genre = (typeof GENRES)[number];

export const AVAILABILITY = [
  { value: "open-collab", label: "Open to collab", short: "Open to collab" },
  { value: "open-paid", label: "Open to paid gigs", short: "Paid gigs" },
  { value: "busy", label: "Busy", short: "Busy" },
] as const;

export const GOALS = [
  { value: "fun", label: "For fun / exposure", short: "Fun & exposure" },
  { value: "paid", label: "Paid work only", short: "Paid only" },
  { value: "both", label: "Open to both", short: "Open to both" },
] as const;

export const TIMELINES = [
  "This week",
  "Within 2 weeks",
  "This month",
  "1–3 months",
  "Flexible",
] as const;

export const BIO_LIMIT = 120;
export const INVITE_DESC_LIMIT = 200;

export function availabilityLabel(value: string): string {
  return AVAILABILITY.find((a) => a.value === value)?.label ?? "Open to collab";
}

export function availabilityShort(value: string): string {
  return AVAILABILITY.find((a) => a.value === value)?.short ?? "Open to collab";
}

export function goalLabel(value: string): string {
  return GOALS.find((g) => g.value === value)?.label ?? "Open to both";
}

export function goalShort(value: string): string {
  return GOALS.find((g) => g.value === value)?.short ?? "Open to both";
}

const AVATAR_GRADIENTS = [
  ["#F97316", "#7C2D12"],
  ["#A3A3A3", "#262626"],
  ["#FB923C", "#9A3412"],
  ["#737373", "#171717"],
  ["#EA580C", "#431407"],
  ["#D4D4D4", "#404040"],
  ["#C2410C", "#1C1917"],
  ["#FDBA74", "#78350F"],
];

export function gradientFor(seed: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 100000;
  }
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length] as [string, string];
}

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function timeAgo(input: Date | string | number): string {
  const date = input instanceof Date ? input : new Date(input);
  const seconds = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}
