"use client";

import { useActionState, useState } from "react";
import { adminProfileAction, profileAction } from "@/server/actions";
import { AVAILABILITY, CATEGORIES } from "@/lib/constants";
import type { Practitioner } from "@/server/db/schema";
import { Button, Field, Notice, fieldClass } from "./ui";

export function ProfileForm({
  profile,
  defaultCategory,
  email,
  adminProfileId,
}: {
  profile?: Practitioner | null;
  defaultCategory: string;
  email: string;
  adminProfileId?: string;
}) {
  const [state, action, pending] = useActionState(adminProfileId ? adminProfileAction : profileAction, null);
  const [profilePhoto, setProfilePhoto] = useState(profile?.profilePhoto ?? "");
  const [clipUrl, setClipUrl] = useState(profile?.clipUrl ?? "");
  const [uploading, setUploading] = useState<"profile-photo" | "video-reel" | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");

  async function uploadMedia(kind: "profile-photo" | "video-reel", file: File) {
    setUploading(kind);
    setUploadError("");
    setUploadMessage("");
    try {
      const signedResponse = await fetch("/api/profile-media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          contentType: file.type,
          size: file.size,
          ...(adminProfileId ? { practitionerId: adminProfileId } : {}),
        }),
      });
      const signedPayload = await signedResponse.json() as {
        error?: string;
        key?: string;
        uploadUrl?: string;
      };
      if (!signedResponse.ok) {
        throw new Error(signedPayload.error ?? "Could not start the upload.");
      }
      if (!signedPayload.key || !signedPayload.uploadUrl) {
        throw new Error("The upload service returned an invalid response.");
      }

      const putResponse = await fetch(signedPayload.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!putResponse.ok) {
        throw new Error("Upload failed. Check the R2 bucket CORS settings and try again.");
      }

      const completeResponse = await fetch("/api/profile-media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: signedPayload.key,
          ...(adminProfileId ? { practitionerId: adminProfileId } : {}),
        }),
      });
      const completePayload = await completeResponse.json() as {
        error?: string;
        mediaUrl?: string;
      };
      if (!completeResponse.ok) {
        throw new Error(completePayload.error ?? "Could not verify the uploaded file.");
      }
      if (!completePayload.mediaUrl) {
        throw new Error("The upload service returned an invalid media URL.");
      }

      if (kind === "profile-photo") setProfilePhoto(completePayload.mediaUrl);
      else setClipUrl(completePayload.mediaUrl);
      setUploadMessage(`${kind === "profile-photo" ? "Profile picture" : "Video reel"} uploaded. Save your profile to publish it.`);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The file upload failed.");
    } finally {
      setUploading(null);
    }
  }

  return (
    <form action={action} className="grid gap-4">
      {adminProfileId && <input type="hidden" name="profileId" value={adminProfileId} />}
      <Notice error={state?.error} message={state?.message} />
      {uploadError && <Notice error={uploadError} />}
      {uploadMessage && <p className="text-sm text-emerald-400" aria-live="polite">{uploadMessage}</p>}
      <Field label="Full name *">
        <input name="fullName" required defaultValue={profile?.fullName} className={fieldClass} placeholder="Your full name" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category *">
          <select name="category" defaultValue={profile?.category ?? defaultCategory} className={fieldClass}>
            {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Location">
        <input name="location" required defaultValue={profile?.location} className={fieldClass} placeholder="Lagos, Nigeria" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Years of experience">
          <input name="experienceYears" type="number" min={0} defaultValue={profile?.experienceYears ?? 0} className={fieldClass} />
        </Field>
        <Field label="Availability">
          <select name="availability" defaultValue={profile?.availability ?? "Available"} className={fieldClass}>
            {AVAILABILITY.map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Rate">
        <input name="rateRange" defaultValue={profile?.rateRange} className={fieldClass} placeholder="e.g. ₦50,000 - ₦500,000 per project" />
      </Field>
      <Field label="Bio *">
        <textarea name="bio" required minLength={20} rows={5} defaultValue={profile?.bio} className={fieldClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email *">
          <input name="email" type="email" required defaultValue={profile?.email || email} className={fieldClass} />
        </Field>
        <Field label="Phone">
          <input name="phone" defaultValue={profile?.phone} className={fieldClass} placeholder="+234 ..." />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Instagram">
          <input name="instagram" defaultValue={profile?.instagram} className={fieldClass} placeholder="@yourhandle" />
        </Field>
        <Field label="Website">
          <input name="website" defaultValue={profile?.website} className={fieldClass} placeholder="https://yourwebsite.com" />
        </Field>
      </div>
      <Field label="Showreel">
        <input name="showreelUrl" defaultValue={profile?.showreelUrl} className={fieldClass} placeholder="YouTube or Vimeo link" />
      </Field>
      <Field label="Upload video reel (MP4, WebM or MOV; up to 100 MB)">
        <input
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          disabled={uploading !== null || pending}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void uploadMedia("video-reel", file);
            event.currentTarget.value = "";
          }}
          className={fieldClass}
        />
      </Field>
      {clipUrl && (
        <video src={clipUrl} controls playsInline preload="metadata" className="aspect-video w-full rounded-xl bg-black">
          Your browser does not support video playback.
        </video>
      )}
      <input type="hidden" name="clipUrl" value={clipUrl} readOnly />
      <Field label="Upload profile picture (JPEG, PNG or WebP; up to 5 MB)">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading !== null || pending}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void uploadMedia("profile-photo", file);
            event.currentTarget.value = "";
          }}
          className={fieldClass}
        />
      </Field>
      {profilePhoto && <img src={profilePhoto} alt="Profile picture preview" className="h-32 w-32 rounded-xl object-cover" />}
      <input type="hidden" name="profilePhoto" value={profilePhoto} readOnly />
      <Field label="Notable works">
        <input name="notableWorks" defaultValue={profile?.notableWorks.join(", ")} className={fieldClass} placeholder="Comma-separated titles" />
      </Field>
      <Field label="Additional roles">
        <input name="secondaryRoles" defaultValue={profile?.secondaryRoles.join(", ")} className={fieldClass} placeholder="Comma-separated roles" />
      </Field>
      <Button type="submit" disabled={pending || uploading !== null}>
        {uploading ? "Uploading media..." : pending ? "Saving..." : profile ? "Save profile" : "Create your profile"}
      </Button>
    </form>
  );
}
