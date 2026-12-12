import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  real,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("member"),
  countryCode: text("country_code").notNull().default("NG"),
  state: text("state").notNull().default(""),
  accountType: text("account_type").notNull().default("practitioner"),
  practitionerType: text("practitioner_type"),
  emailVerified: boolean("email_verified").notNull().default(true),
  emailVerificationToken: text("email_verification_token"),
  emailVerificationExpires: timestamp("email_verification_expires", { withTimezone: true }),
  resetToken: text("reset_token"),
  resetExpires: timestamp("reset_expires", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const practitioners = pgTable("practitioners", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").unique().references(() => users.id, { onDelete: "set null" }),
  fullName: text("full_name").notNull(),
  category: text("category").notNull(),
  location: text("location").notNull().default(""),
  countryCode: text("country_code").notNull().default("NG"),
  experienceYears: integer("experience_years").notNull().default(0),
  availability: text("availability").notNull().default("Available"),
  rateRange: text("rate_range").notNull().default(""),
  bio: text("bio").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  instagram: text("instagram").notNull().default(""),
  website: text("website").notNull().default(""),
  showreelUrl: text("showreel_url").notNull().default(""),
  clipUrl: text("clip_url").notNull().default(""),
  profilePhoto: text("profile_photo").notNull().default(""),
  notableWorks: jsonb("notable_works").$type<string[]>().notNull().default([]),
  secondaryRoles: jsonb("secondary_roles").$type<string[]>().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  featureRequested: boolean("feature_requested").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ratings = pgTable(
  "ratings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    practitionerId: uuid("practitioner_id")
      .notNull()
      .references(() => practitioners.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    professionalism: smallint("professionalism").notNull(),
    skillLevel: smallint("skill_level").notNull(),
    collaboration: smallint("collaboration").notNull(),
    overall: smallint("overall").notNull(),
    review: text("review").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("ratings_practitioner_user").on(table.practitionerId, table.userId)],
);

export const practitionerLikes = pgTable(
  "practitioner_likes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    practitionerId: uuid("practitioner_id")
      .notNull()
      .references(() => practitioners.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("practitioner_likes_user").on(table.practitionerId, table.userId)],
);

export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  targetType: text("target_type").notNull(),
  targetId: uuid("target_id").notNull(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  constructive: boolean("constructive").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const newsArticles = pgTable("news_articles", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull().default(""),
  content: text("content").notNull().default(""),
  category: text("category").notNull().default("Industry News"),
  authorName: text("author_name").notNull().default("TheNollyWoodHub Editorial"),
  coverImage: text("cover_image").notNull().default(""),
  featured: boolean("featured").notNull().default(false),
  countryCode: text("country_code").notNull().default("NG"),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  views: integer("views").notNull().default(0),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
});

export const movies = pgTable("movies", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  synopsis: text("synopsis").notNull().default(""),
  tagline: text("tagline").notNull().default(""),
  director: text("director").notNull().default(""),
  producer: text("producer").notNull().default(""),
  genres: jsonb("genres").$type<string[]>().notNull().default([]),
  status: text("status").notNull().default("Coming Soon"),
  rating: real("rating").notNull().default(0),
  posterUrl: text("poster_url").notNull().default(""),
  trailerUrl: text("trailer_url").notNull().default(""),
  platforms: jsonb("platforms").$type<string[]>().notNull().default([]),
  releaseDate: date("release_date"),
  countryCode: text("country_code").notNull().default("NG"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditions = pgTable("auditions", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  productionTitle: text("production_title").notNull().default(""),
  productionType: text("production_type").notNull().default("Feature Film"),
  status: text("status").notNull().default("Open"),
  location: text("location").notNull().default(""),
  countryCode: text("country_code").notNull().default("NG"),
  isOnline: boolean("is_online").notNull().default(false),
  auditionDate: date("audition_date"),
  deadline: date("deadline"),
  description: text("description").notNull().default(""),
  requirements: text("requirements").notNull().default(""),
  roles: jsonb("roles").$type<string[]>().notNull().default([]),
  producerName: text("producer_name").notNull().default(""),
  contactEmail: text("contact_email").notNull().default(""),
  contactPhone: text("contact_phone").notNull().default(""),
  posterUrl: text("poster_url").notNull().default(""),
  clipUrl: text("clip_url").notNull().default(""),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const applications = pgTable(
  "applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    auditionId: uuid("audition_id")
      .notNull()
      .references(() => auditions.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    note: text("note").notNull().default(""),
    status: text("status").notNull().default("New"),
    internalNote: text("internal_note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("applications_audition_user").on(table.auditionId, table.userId)],
);

export const awards = pgTable("awards", {
  id: uuid("id").primaryKey().defaultRandom(),
  year: integer("year").notNull(),
  category: text("category").notNull(),
  winnerName: text("winner_name").notNull(),
  movieTitle: text("movie_title").notNull().default(""),
  description: text("description").notNull().default(""),
  nominees: jsonb("nominees").$type<string[]>().notNull().default([]),
  countryCode: text("country_code").notNull().default("NG"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const guilds = pgTable("guilds", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  abbreviation: text("abbreviation").notNull().default(""),
  description: text("description").notNull().default(""),
  foundedYear: integer("founded_year"),
  category: text("category").notNull().default(""),
  countryCode: text("country_code").notNull().default("NG"),
  website: text("website").notNull().default(""),
});

export const historyEras = pgTable("history_eras", {
  id: uuid("id").primaryKey().defaultRandom(),
  sortOrder: integer("sort_order").notNull(),
  era: text("era").notNull(),
  years: text("years").notNull(),
  description: text("description").notNull().default(""),
  tone: text("tone").notNull().default("gold"),
  pioneers: jsonb("pioneers").$type<string[]>().notNull().default([]),
  events: jsonb("events").$type<{ year: number; event: string }[]>().notNull().default([]),
  countryCode: text("country_code").notNull().default("NG"),
});

export const jobs = pgTable("jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  type: text("type").notNull(),
  location: text("location").notNull(),
  description: text("description").notNull().default(""),
  countryCode: text("country_code").notNull().default("NG"),
});

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull().default(""),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const plans = pgTable(
  "plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    amountMinor: integer("amount_minor").notNull(),
    currency: text("currency").notNull(),
    interval: text("interval").notNull().default("month"),
    countryCode: text("country_code"),
    features: jsonb("features").$type<string[]>().notNull().default([]),
    active: boolean("active").notNull().default(true),
  },
  (table) => [unique("plans_code_currency").on(table.code, table.currency)],
);

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  planCode: text("plan_code").notNull(),
  currency: text("currency").notNull(),
  countryCode: text("country_code").notNull(),
  status: text("status").notNull(),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  planCode: text("plan_code").notNull(),
  amountMinor: integer("amount_minor").notNull(),
  currency: text("currency").notNull(),
  countryCode: text("country_code").notNull(),
  provider: text("provider").notNull(),
  providerRef: text("provider_ref").notNull().default(""),
  status: text("status").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  channel: text("channel").notNull(),
  recipient: text("recipient").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("logged"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Practitioner = typeof practitioners.$inferSelect;
export type Audition = typeof auditions.$inferSelect;
export type Movie = typeof movies.$inferSelect;
export type NewsArticle = typeof newsArticles.$inferSelect;
export type Plan = typeof plans.$inferSelect;
