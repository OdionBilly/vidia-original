import { z } from "zod";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { ACCOUNT_TYPES, AUDITION_STATUSES, AVAILABILITY, CATEGORIES, NEWS_CATEGORIES, PRODUCTION_TYPES } from "@/lib/constants";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(80),
  accountType: z.enum(ACCOUNT_TYPES),
  practitionerType: z.enum(CATEGORIES).optional(),
  state: z.enum(NIGERIAN_STATES),
}).superRefine((account, context) => {
  if (account.accountType === "practitioner" && !account.practitionerType) {
    context.addIssue({
      code: "custom",
      path: ["practitionerType"],
      message: "Choose your practitioner role.",
    });
  }
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  category: z.enum(CATEGORIES),
  location: z.string().trim().min(2).max(120),
  countryCode: z.literal("NG"),
  experienceYears: z.coerce.number().int().min(0).max(80),
  availability: z.enum(AVAILABILITY),
  rateRange: z.string().trim().max(120).optional().default(""),
  bio: z.string().trim().min(20).max(5000),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(""),
  instagram: z.string().trim().max(80).optional().default(""),
  website: z.string().trim().max(200).optional().default(""),
  showreelUrl: z.string().trim().max(300).optional().default(""),
  clipUrl: z.string().trim().max(500).optional().default(""),
  profilePhoto: z.string().trim().max(500).optional().default(""),
  notableWorks: z.string().trim().max(500).optional().default(""),
  secondaryRoles: z.string().trim().max(500).optional(),
});

export const ratingSchema = z.object({
  practitionerId: z.string().uuid(),
  professionalism: z.coerce.number().int().min(1).max(5),
  skillLevel: z.coerce.number().int().min(1).max(5),
  collaboration: z.coerce.number().int().min(1).max(5),
  overall: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().max(1000).optional().default(""),
});

export const commentSchema = z.object({
  targetType: z.enum(["practitioner", "news"]),
  targetId: z.string().uuid(),
  body: z.string().trim().min(2).max(2000),
  constructive: z.boolean().optional().default(false),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().max(140).optional().default(""),
  message: z.string().trim().min(10).max(4000),
});

export const auditionSchema = z.object({
  title: z.string().trim().min(3).max(160),
  productionTitle: z.string().trim().min(2).max(160),
  productionType: z.enum(PRODUCTION_TYPES),
  status: z.enum(AUDITION_STATUSES),
  location: z.string().trim().min(2).max(160),
  countryCode: z.literal("NG"),
  isOnline: z.boolean().optional().default(false),
  auditionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  description: z.string().trim().min(20).max(5000),
  requirements: z.string().trim().max(2000).optional().default(""),
  roles: z.string().trim().min(2).max(500),
  producerName: z.string().trim().max(160).optional().default(""),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().max(40).optional().default(""),
});

export const newsSchema = z.object({
  title: z.string().trim().min(4).max(180),
  category: z.enum(NEWS_CATEGORIES),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(20).max(20000),
  countryCode: z.literal("NG"),
  coverImage: z.string().trim().max(500).optional().default(""),
});

export const applicationSchema = z.object({
  auditionId: z.string().uuid(),
  note: z.string().trim().max(1000).optional().default(""),
});

export const applicationStatusSchema = z.enum(["New", "Shortlisted", "Interview", "Selected", "Rejected"]);

export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

export function fail(error: string): Result<never> {
  return { ok: false, error };
}
