import { randomUUID } from "node:crypto";
import {
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const MEDIA_UPLOADS = {
  "profile-photo": {
    maxBytes: 5 * 1024 * 1024,
    types: {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    },
  },
  "video-reel": {
    maxBytes: 100 * 1024 * 1024,
    types: {
      "video/mp4": "mp4",
      "video/webm": "webm",
      "video/quicktime": "mov",
    },
  },
} as const;

export type ProfileMediaKind = keyof typeof MEDIA_UPLOADS;

export function isProfileMediaKind(value: string): value is ProfileMediaKind {
  return Object.hasOwn(MEDIA_UPLOADS, value);
}

export function validateProfileMedia(
  kind: string,
  contentType: string,
  size: number,
): { extension: string } | null {
  if (!Number.isSafeInteger(size) || size <= 0) return null;
  if (!isProfileMediaKind(kind)) return null;

  const policy = MEDIA_UPLOADS[kind];
  if (size > policy.maxBytes) return null;
  const extension = Object.entries(policy.types).find(([type]) => type === contentType)?.[1];
  return extension ? { extension } : null;
}

function storageConfig() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;
  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) {
    const missing = [
      ["R2_ACCOUNT_ID", accountId],
      ["R2_ACCESS_KEY_ID", accessKeyId],
      ["R2_SECRET_ACCESS_KEY", secretAccessKey],
      ["R2_BUCKET_NAME", bucket],
      ["R2_PUBLIC_URL", publicUrl],
    ].filter(([, value]) => !value).map(([name]) => name);
    throw new Error(`Missing R2 configuration: ${missing.join(", ")}`);
  }

  return {
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    accessKeyId,
    secretAccessKey,
    bucket,
    publicUrl,
  };
}

let client: S3Client | undefined;

function storageClient() {
  const config = storageConfig();
  client ??= new S3Client({
    region: "auto",
    endpoint: config.endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });
  return { client, config };
}

export async function createProfileMediaUpload(
  userId: string,
  kind: ProfileMediaKind,
  contentType: string,
  size: number,
  extension: string,
) {
  const key = `practitioner-media/${userId}/${kind}/${randomUUID()}.${extension}`;
  const { client: s3, config } = storageClient();
  const uploadUrl = await getSignedUrl(
    s3,
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: size,
    }),
    { expiresIn: 300 },
  );
  return { key, uploadUrl };
}

export async function confirmProfileMediaUpload(key: string) {
  const { client: s3, config } = storageClient();
  const object = await s3.send(new HeadObjectCommand({ Bucket: config.bucket, Key: key }));
  const publicUrl = `${config.publicUrl}/${key.split("/").map(encodeURIComponent).join("/")}`;
  return { contentType: object.ContentType ?? "", size: object.ContentLength ?? 0, publicUrl };
}
