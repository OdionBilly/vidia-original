import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { slugify } from "@/lib/format";
import { db } from "../db";
import { applications, auditions, awards, contactMessages, guilds, historyEras, jobs, movies, newsArticles, users } from "../db/schema";
import { resolveEntitlements } from "@/lib/entitlements";
import { getViewerAccess } from "./billing";
import { sendNotification } from "./notifications";
import { fail, type Result } from "../validators";

export async function listNews(filters: { q?: string; category?: string }) {
  const where = [];
  if (filters.q) {
    const term = `%${filters.q.replace(/[%_]/g, "")}%`;
    where.push(or(ilike(newsArticles.title, term), ilike(newsArticles.excerpt, term)));
  }
  if (filters.category) where.push(eq(newsArticles.category, filters.category));
  return db
    .select()
    .from(newsArticles)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(newsArticles.publishedAt));
}

export async function getNews(slug: string) {
  const [article] = await db.select().from(newsArticles).where(eq(newsArticles.slug, slug)).limit(1);
  if (!article) return null;
  await db.update(newsArticles).set({ views: sql`${newsArticles.views} + 1` }).where(eq(newsArticles.id, article.id));
  return article;
}

export async function publishNews(input: {
  title: string;
  category: string;
  excerpt: string;
  content: string;
  countryCode: string;
  coverImage: string;
}) {
  let slug = slugify(input.title) || "story";
  const [clash] = await db.select({ id: newsArticles.id }).from(newsArticles).where(eq(newsArticles.slug, slug)).limit(1);
  if (clash) slug = `${slug}-${Date.now().toString().slice(-4)}`;
  const [row] = await db
    .insert(newsArticles)
    .values({ ...input, slug, featured: false })
    .returning();
  return row;
}

export async function listMovies(q?: string) {
  const term = q ? `%${q.replace(/[%_]/g, "")}%` : null;
  return db
    .select()
    .from(movies)
    .where(term ? or(ilike(movies.title, term), ilike(movies.director, term), ilike(movies.synopsis, term)) : undefined)
    .orderBy(desc(movies.releaseDate));
}

export async function getMovie(id: string) {
  const [movie] = await db.select().from(movies).where(eq(movies.id, id)).limit(1);
  return movie ?? null;
}

export async function listAuditions(filters: { status?: string; type?: string; country?: string }) {
  const where = [];
  if (filters.status) where.push(eq(auditions.status, filters.status));
  if (filters.type) where.push(eq(auditions.productionType, filters.type));
  if (filters.country && filters.country !== "ALL") where.push(eq(auditions.countryCode, filters.country));
  return db
    .select()
    .from(auditions)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(auditions.auditionDate));
}

export async function openAuditionCount() {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(auditions)
    .where(eq(auditions.status, "Open"));
  return row?.count ?? 0;
}

export async function getAudition(id: string) {
  const [audition] = await db.select().from(auditions).where(eq(auditions.id, id)).limit(1);
  return audition ?? null;
}

export async function createAudition(
  userId: string,
  role: string,
  input: {
    title: string;
    productionTitle: string;
    productionType: string;
    status: string;
    location: string;
    countryCode: string;
    isOnline: boolean;
    auditionDate?: string;
    deadline?: string;
    description: string;
    requirements: string;
    roles: string;
    producerName: string;
    contactEmail: string;
    contactPhone: string;
  },
): Promise<Result<{ id: string }>> {
  const access = await getViewerAccess(userId, role);
  if (!access.entitlements.postAuditions) {
    return fail("Posting auditions requires a Studio subscription.");
  }
  const roles = input.roles
    .split(",")
    .map((roleName) => roleName.trim())
    .filter(Boolean);
  const [row] = await db
    .insert(auditions)
    .values({
      title: input.title,
      productionTitle: input.productionTitle,
      productionType: input.productionType,
      status: input.status,
      location: input.location,
      countryCode: input.countryCode,
      isOnline: input.isOnline,
      auditionDate: input.auditionDate || null,
      deadline: input.deadline || null,
      description: input.description,
      requirements: input.requirements,
      roles,
      producerName: input.producerName,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      createdBy: userId,
    })
    .returning({ id: auditions.id });
  return { ok: true, data: row };
}

export async function applyToAudition(userId: string, role: string, auditionId: string, note: string): Promise<Result<{ id: string }>> {
  const access = await getViewerAccess(userId, role);
  if (!access.entitlements.applyToAuditions) {
    return fail("A Talent or Studio subscription is required to apply.");
  }
  const audition = await getAudition(auditionId);
  if (!audition) return fail("That audition could not be found.");
  if (audition.status === "Closed") return fail("This audition is closed.");
  const [existing] = await db
    .select({ id: applications.id })
    .from(applications)
    .where(and(eq(applications.auditionId, auditionId), eq(applications.userId, userId)))
    .limit(1);
  if (existing) return fail("You have already applied to this audition.");
  const [row] = await db.insert(applications).values({ auditionId, userId, note }).returning({ id: applications.id });
  if (audition.contactEmail) {
    await sendNotification({
      userId: audition.createdBy,
      recipient: audition.contactEmail,
      subject: `New application: ${audition.title}`,
      body: `A practitioner applied to ${audition.productionTitle}. Note: ${note || "No note."}`,
    });
  }
  return { ok: true, data: row };
}

export async function userHasApplied(userId: string, auditionId: string) {
  const [row] = await db
    .select({ id: applications.id })
    .from(applications)
    .where(and(eq(applications.auditionId, auditionId), eq(applications.userId, userId)))
    .limit(1);
  return Boolean(row);
}

export async function listApplicants(auditionId: string, userId: string, role: string) {
  const audition = await getAudition(auditionId);
  if (!audition) return [];
  const access = await getViewerAccess(userId, role);
  const allowed = role === "admin" || (access.entitlements.viewApplicants && audition.createdBy === userId);
  if (!allowed) return [];
  return db
    .select({
      id: applications.id,
      note: applications.note,
      status: applications.status,
      internalNote: applications.internalNote,
      createdAt: applications.createdAt,
      updatedAt: applications.updatedAt,
      name: users.name,
      email: users.email,
      countryCode: users.countryCode,
    })
    .from(applications)
    .innerJoin(users, eq(users.id, applications.userId))
    .where(eq(applications.auditionId, auditionId))
    .orderBy(desc(applications.createdAt));
}

export const APPLICATION_STATUSES = ["New", "Shortlisted", "Interview", "Selected", "Rejected"] as const;

export async function listStudioApplications(userId: string, role: string) {
  const access = await getViewerAccess(userId, role);
  if (role !== "admin" && !access.entitlements.viewApplicants) return [];
  const where = role === "admin"
    ? undefined
    : eq(auditions.createdBy, userId);
  return db
    .select({
      applicationId: applications.id,
      applicationStatus: applications.status,
      applicationNote: applications.note,
      internalNote: applications.internalNote,
      applicationCreatedAt: applications.createdAt,
      applicantName: users.name,
      applicantEmail: users.email,
      applicantId: users.id,
      auditionId: auditions.id,
      auditionTitle: auditions.title,
      productionTitle: auditions.productionTitle,
      auditionStatus: auditions.status,
    })
    .from(applications)
    .innerJoin(users, eq(users.id, applications.userId))
    .innerJoin(auditions, eq(auditions.id, applications.auditionId))
    .where(where)
    .orderBy(desc(applications.createdAt));
}

export async function listTalentApplications(userId: string) {
  return db
    .select({
      applicationId: applications.id,
      applicationStatus: applications.status,
      applicationNote: applications.note,
      applicationCreatedAt: applications.createdAt,
      applicationUpdatedAt: applications.updatedAt,
      auditionId: auditions.id,
      auditionTitle: auditions.title,
      productionTitle: auditions.productionTitle,
      auditionStatus: auditions.status,
      auditionDate: auditions.auditionDate,
      deadline: auditions.deadline,
    })
    .from(applications)
    .innerJoin(auditions, eq(auditions.id, applications.auditionId))
    .where(eq(applications.userId, userId))
    .orderBy(desc(applications.createdAt));
}

export async function updateApplicationStatus(
  applicationId: string,
  userId: string,
  role: string,
  status: typeof APPLICATION_STATUSES[number],
  internalNote: string,
): Promise<Result<{ id: string }>> {
  const access = await getViewerAccess(userId, role);
  if (role !== "admin" && !access.entitlements.viewApplicants) {
    return fail("Application management requires a Studio subscription.");
  }
  const [application] = await db
    .select({
      id: applications.id,
      applicantUserId: applications.userId,
      auditionId: applications.auditionId,
      createdBy: auditions.createdBy,
      auditionTitle: auditions.title,
      applicantEmail: users.email,
      applicantName: users.name,
    })
    .from(applications)
    .innerJoin(auditions, eq(auditions.id, applications.auditionId))
    .innerJoin(users, eq(users.id, applications.userId))
    .where(eq(applications.id, applicationId))
    .limit(1);
  if (!application) return fail("Application could not be found.");
  if (role !== "admin" && application.createdBy !== userId) {
    return fail("You can only manage applications for your own auditions.");
  }
  await db
    .update(applications)
    .set({ status, internalNote: internalNote.trim(), updatedAt: new Date() })
    .where(eq(applications.id, applicationId));
  await sendNotification({
    userId: application.applicantUserId,
    recipient: application.applicantEmail,
    subject: `Application update: ${application.auditionTitle}`,
    body: `Hello ${application.applicantName}, your application status for "${application.auditionTitle}" is now ${status}.`,
  });
  return { ok: true, data: { id: applicationId } };
}

export async function listAwards() {
  return db.select().from(awards).orderBy(desc(awards.year), awards.category);
}

export async function listGuilds() {
  return db.select().from(guilds).orderBy(guilds.name);
}

export async function listHistory() {
  return db.select().from(historyEras).orderBy(historyEras.sortOrder);
}

export async function listJobs() {
  return db.select().from(jobs).orderBy(jobs.title);
}

export async function saveContact(input: { name: string; email: string; subject: string; message: string }) {
  await db.insert(contactMessages).values(input);
  await sendNotification({
    recipient: "hello@thenollywoodhub.test",
    subject: input.subject || "New contact message",
    body: `${input.name} <${input.email}>\n\n${input.message}`,
  });
}

export function canPostAuditions(role: string, planCode: string | null, active: boolean) {
  return resolveEntitlements(role, planCode, active).postAuditions;
}
