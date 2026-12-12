export const CATEGORIES = [
  "Actor",
  "Director",
  "Producer",
  "Writer",
  "Editor",
  "Cinematographer",
  "Sound Engineer",
  "Makeup Artist",
  "Costume Designer",
  "Location Scout",
  "Equipment Rental",
  "Production Manager",
  "Stunt Coordinator",
  "Art Director",
  "Casting Director",
] as const;

export const CREW_CATEGORIES = CATEGORIES.filter(
  (category) => category !== "Actor" && category !== "Producer",
);

export const AVAILABILITY = ["Available", "Busy", "Available for Select Projects"] as const;

export const NEWS_CATEGORIES = [
  "Industry News",
  "Exclusive Interview",
  "Behind the Scenes",
  "Constructive Criticism",
  "Industry Gist",
  "Awards & Recognition",
] as const;

export const PRODUCTION_TYPES = [
  "Feature Film",
  "Web Series",
  "TV Series",
  "Short Film",
  "Commercial",
  "Documentary",
] as const;

export const AUDITION_STATUSES = ["Open", "Upcoming", "Closed"] as const;

export const ACCOUNT_TYPES = ["practitioner", "fan"] as const;

export type AccountType = (typeof ACCOUNT_TYPES)[number];
