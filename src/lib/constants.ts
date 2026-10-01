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

export const CATEGORY_BLURBS: Record<string, string> = {
  Actor: "Performers carrying the story from lead to ensemble.",
  Director: "The vision that turns a script into a picture.",
  Producer: "The people who assemble money, crew, and a shoot.",
  Writer: "Screenplays, series bibles, and dialogue that travels.",
  Editor: "The cut that finds the film inside the footage.",
  Cinematographer: "Light, lens, and the look of the picture.",
  "Sound Engineer": "Dialogue, design, and mixes that hold a scene.",
  "Makeup Artist": "Faces, continuity, and character on camera.",
  "Costume Designer": "Wardrobe that tells you who someone is.",
  "Location Scout": "The rooms, streets, and landscapes a story needs.",
  "Equipment Rental": "Cameras, lights, and grip ready for the call sheet.",
  "Production Manager": "Schedules, budgets, and a set that stays standing.",
  "Stunt Coordinator": "Action that looks dangerous and stays safe.",
  "Art Director": "Sets, texture, and the world around the actors.",
  "Casting Director": "The search that puts the right face in the role.",
};
