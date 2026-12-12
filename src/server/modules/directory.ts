import { and, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { CREW_CATEGORIES } from "@/lib/constants";
import { db } from "../db";
import { comments, practitionerLikes, practitioners, ratings, users } from "../db/schema";
import { fail, type Result } from "../validators";

export type PractitionerFilters = {
  q?: string;
  category?: string;
  group?: string;
  availability?: string;
};

function searchTerm(value: string) {
  return `%${value.replace(/[%_]/g, "")}%`;
}

export async function listPractitioners(filters: PractitionerFilters) {
  const where = [];
  if (filters.q) {
    const term = searchTerm(filters.q);
    where.push(or(
      ilike(practitioners.fullName, term),
      ilike(practitioners.category, term),
      ilike(practitioners.location, term),
      ilike(practitioners.bio, term),
    ));
  }
  if (filters.category) where.push(eq(practitioners.category, filters.category));
  if (filters.group === "crew") where.push(inArray(practitioners.category, CREW_CATEGORIES));
  if (filters.availability) where.push(eq(practitioners.availability, filters.availability));
  where.push(eq(practitioners.countryCode, "NG"));

  return db
    .select()
    .from(practitioners)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(practitioners.featured), practitioners.fullName);
}

export async function categoryCounts() {
  const rows = await db
    .select({
      category: practitioners.category,
      count: sql<number>`count(*)::int`,
    })
    .from(practitioners)
    .groupBy(practitioners.category);
  return new Map(rows.map((row) => [row.category, row.count]));
}

export async function getPractitioner(id: string, viewerId?: string) {
  const [person] = await db.select().from(practitioners).where(eq(practitioners.id, id)).limit(1);
  if (!person) return null;
  const [score] = await db
    .select({
      count: sql<number>`count(*)::int`,
      overall: sql<number>`coalesce(round(avg(${ratings.overall})::numeric, 1), 0)::float`,
    })
    .from(ratings)
    .where(eq(ratings.practitionerId, id));
  const reviewRows = await db
    .select({
      id: ratings.id,
      overall: ratings.overall,
      professionalism: ratings.professionalism,
      skillLevel: ratings.skillLevel,
      collaboration: ratings.collaboration,
      review: ratings.review,
      createdAt: ratings.createdAt,
      name: users.name,
    })
    .from(ratings)
    .innerJoin(users, eq(users.id, ratings.userId))
    .where(eq(ratings.practitionerId, id))
    .orderBy(desc(ratings.createdAt));
  const commentRows = await listComments("practitioner", id);
  const [likeStats] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(practitionerLikes)
    .where(eq(practitionerLikes.practitionerId, id));
  const [viewerLike] = viewerId
    ? await db
        .select({ id: practitionerLikes.id })
        .from(practitionerLikes)
        .where(and(eq(practitionerLikes.practitionerId, id), eq(practitionerLikes.userId, viewerId)))
        .limit(1)
    : [];
  return {
    person,
    score: score ?? { count: 0, overall: 0 },
    reviews: reviewRows,
    comments: commentRows,
    likeCount: likeStats?.count ?? 0,
    liked: Boolean(viewerLike),
  };
}

export async function togglePractitionerLike(userId: string, practitionerId: string): Promise<Result<{ liked: boolean; count: number }>> {
  const [person] = await db
    .select({ id: practitioners.id })
    .from(practitioners)
    .where(eq(practitioners.id, practitionerId))
    .limit(1);
  if (!person) return fail("That practitioner could not be found.");

  const [existing] = await db
    .select({ id: practitionerLikes.id })
    .from(practitionerLikes)
    .where(and(eq(practitionerLikes.practitionerId, practitionerId), eq(practitionerLikes.userId, userId)))
    .limit(1);

  if (existing) {
    await db.delete(practitionerLikes).where(eq(practitionerLikes.id, existing.id));
  } else {
    await db.insert(practitionerLikes).values({ practitionerId, userId }).onConflictDoNothing();
  }

  const [likeStats] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(practitionerLikes)
    .where(eq(practitionerLikes.practitionerId, practitionerId));
  return { ok: true, data: { liked: !existing, count: likeStats?.count ?? 0 } };
}

export async function listComments(targetType: string, targetId: string) {
  return db
    .select({
      id: comments.id,
      body: comments.body,
      constructive: comments.constructive,
      createdAt: comments.createdAt,
      name: users.name,
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.userId))
    .where(and(eq(comments.targetType, targetType), eq(comments.targetId, targetId)))
    .orderBy(desc(comments.createdAt));
}

export async function profileForUser(userId: string) {
  const [person] = await db.select().from(practitioners).where(eq(practitioners.userId, userId)).limit(1);
  return person ?? null;
}

type ProfileInput = {
  fullName: string;
  category: string;
  location: string;
  countryCode: string;
  experienceYears: number;
  availability: string;
  rateRange: string;
  bio: string;
  email: string;
  phone: string;
  instagram: string;
  website: string;
  showreelUrl: string;
  clipUrl: string;
  profilePhoto: string;
  notableWorks: string;
  secondaryRoles?: string;
};

function splitList(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function profileValues(input: ProfileInput) {
  return {
    fullName: input.fullName,
    category: input.category,
    location: input.location,
    countryCode: "NG",
    experienceYears: input.experienceYears,
    availability: input.availability,
    rateRange: input.rateRange,
    bio: input.bio,
    email: input.email,
    phone: input.phone,
    instagram: input.instagram.replace(/^@/, ""),
    website: input.website,
    showreelUrl: input.showreelUrl,
    clipUrl: input.clipUrl,
    profilePhoto: input.profilePhoto,
    notableWorks: splitList(input.notableWorks),
    ...(input.secondaryRoles === undefined ? {} : { secondaryRoles: splitList(input.secondaryRoles) }),
    updatedAt: new Date(),
  };
}

export async function saveProfile(userId: string, input: ProfileInput): Promise<Result<{ id: string }>> {
  const values = profileValues(input);
  const existing = await profileForUser(userId);
  if (existing) {
    await db.update(practitioners).set(values).where(eq(practitioners.id, existing.id));
    return { ok: true, data: { id: existing.id } };
  }
  const [created] = await db.insert(practitioners).values({ ...values, userId }).returning({ id: practitioners.id });
  return { ok: true, data: { id: created.id } };
}

export async function updatePractitionerProfile(
  practitionerId: string,
  input: ProfileInput,
): Promise<Result<{ id: string }>> {
  const [updated] = await db
    .update(practitioners)
    .set(profileValues(input))
    .where(eq(practitioners.id, practitionerId))
    .returning({ id: practitioners.id });
  if (!updated) return fail("That practitioner profile could not be found.");
  return { ok: true, data: updated };
}

export async function upsertRating(
  userId: string,
  input: {
    practitionerId: string;
    professionalism: number;
    skillLevel: number;
    collaboration: number;
    overall: number;
    review: string;
  },
): Promise<Result<{ id: string }>> {
  const person = await getPractitioner(input.practitionerId);
  if (!person) return fail("That profile could not be found.");
  if (person.person.userId === userId) return fail("You can rate other professionals, not your own profile.");
  const [row] = await db
    .insert(ratings)
    .values({ ...input, userId })
    .onConflictDoUpdate({
      target: [ratings.practitionerId, ratings.userId],
      set: {
        professionalism: input.professionalism,
        skillLevel: input.skillLevel,
        collaboration: input.collaboration,
        overall: input.overall,
        review: input.review,
      },
    })
    .returning({ id: ratings.id });
  return { ok: true, data: row };
}

export async function addComment(
  userId: string,
  input: { targetType: "practitioner" | "news"; targetId: string; body: string; constructive: boolean },
): Promise<Result<{ id: string }>> {
  const [row] = await db
    .insert(comments)
    .values({ ...input, userId })
    .returning({ id: comments.id });
  return { ok: true, data: row };
}

export async function setFeatured(id: string, featured: boolean) {
  await db.update(practitioners).set({ featured, featureRequested: false, updatedAt: new Date() }).where(eq(practitioners.id, id));
}

export async function requestFeatured(userId: string): Promise<Result<{ id: string }>> {
  const profile = await profileForUser(userId);
  if (!profile) return fail("Create your profile before requesting a feature.");
  await db.update(practitioners).set({ featureRequested: true }).where(eq(practitioners.id, profile.id));
  return { ok: true, data: { id: profile.id } };
}
