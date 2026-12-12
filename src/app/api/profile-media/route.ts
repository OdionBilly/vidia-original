import { NextResponse } from "next/server";
import { z } from "zod";
import { getViewerAccess } from "@/server/modules/billing";
import {
  confirmProfileMediaUpload,
  createProfileMediaUpload,
  isProfileMediaKind,
  MEDIA_UPLOADS,
  validateProfileMedia,
} from "@/server/profile-media";
import { currentUser } from "@/server/session";

export const runtime = "nodejs";

const uploadSchema = z.object({
  kind: z.enum(["profile-photo", "video-reel"]),
  contentType: z.string().min(1).max(100),
  size: z.number().int().positive(),
});

const completeSchema = z.object({ key: z.string().min(1).max(500) });

async function authorizePractitioner() {
  const user = await currentUser();
  if (!user) {
    return { response: NextResponse.json({ error: "Sign in to upload profile media." }, { status: 401 }) };
  }
  const access = await getViewerAccess(user.id, user.role, user.countryCode);
  if (!access.entitlements.publishProfile) {
    return { response: NextResponse.json({ error: "Only practitioner accounts can upload profile media." }, { status: 403 }) };
  }
  return { user };
}

async function readJson(request: Request) {
  try {
    return { data: await request.json() as unknown };
  } catch {
    return { error: NextResponse.json({ error: "Invalid JSON request." }, { status: 400 }) };
  }
}

export async function POST(request: Request) {
  const authorization = await authorizePractitioner();
  if ("response" in authorization) return authorization.response;

  const parsedBody = await readJson(request);
  if ("error" in parsedBody) return parsedBody.error;
  const parsed = uploadSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid upload request." }, { status: 400 });
  }
  const { kind, contentType, size } = parsed.data;
  const policy = validateProfileMedia(kind, contentType, size);
  if (!policy) {
    const maxBytes = MEDIA_UPLOADS[kind].maxBytes;
    return NextResponse.json({
      error: `Choose a supported ${kind === "profile-photo" ? "image" : "video"} no larger than ${Math.floor(maxBytes / (1024 * 1024))} MB.`,
    }, { status: 400 });
  }

  const upload = await createProfileMediaUpload(
    authorization.user.id,
    kind,
    contentType,
    size,
    policy.extension,
  );
  return NextResponse.json(upload);
}

export async function PATCH(request: Request) {
  const authorization = await authorizePractitioner();
  if ("response" in authorization) return authorization.response;

  const parsedBody = await readJson(request);
  if ("error" in parsedBody) return parsedBody.error;
  const parsed = completeSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid uploaded media key." }, { status: 400 });
  }

  const prefix = `practitioner-media/${authorization.user.id}/`;
  if (!parsed.data.key.startsWith(prefix)) {
    return NextResponse.json({ error: "That upload does not belong to your account." }, { status: 403 });
  }
  const kind = parsed.data.key.slice(prefix.length).split("/")[0];
  if (!isProfileMediaKind(kind)) {
    return NextResponse.json({ error: "Invalid uploaded media type." }, { status: 400 });
  }

  const uploaded = await confirmProfileMediaUpload(parsed.data.key);
  if (!validateProfileMedia(kind, uploaded.contentType, uploaded.size)) {
    return NextResponse.json({ error: "The uploaded file does not meet the media requirements." }, { status: 400 });
  }
  return NextResponse.json({ mediaUrl: uploaded.publicUrl });
}
