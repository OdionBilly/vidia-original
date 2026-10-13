"use client";

import { useActionState } from "react";
import { profileAction } from "@/server/actions";
import { AFRICAN_COUNTRIES } from "@/lib/countries";
import { AVAILABILITY, CATEGORIES } from "@/lib/constants";
import type { Practitioner } from "@/server/db/schema";
import { Button, Field, Notice, fieldClass } from "./ui";

export function ProfileForm({ profile, countryCode, email }: { profile?: Practitioner | null; countryCode: string; email: string }) {
  const [state, action, pending] = useActionState(profileAction, null);
  return (
    <form action={action} className="grid gap-4">
      <Notice error={state?.error} />
      <Field label="Full name *">
        <input name="fullName" required defaultValue={profile?.fullName} className={fieldClass} placeholder="Your full name" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category *">
          <select name="category" defaultValue={profile?.category ?? "Actor"} className={fieldClass}>
            {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
        </Field>
        <Field label="Country">
          <select name="countryCode" defaultValue={profile?.countryCode ?? countryCode} className={fieldClass}>
            {AFRICAN_COUNTRIES.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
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
      <Field label="Photo URL">
        <input name="profilePhoto" defaultValue={profile?.profilePhoto} className={fieldClass} placeholder="https://" />
      </Field>
      <Field label="Notable works">
        <input name="notableWorks" defaultValue={profile?.notableWorks.join(", ")} className={fieldClass} placeholder="Comma-separated titles" />
      </Field>
      <Button type="submit" disabled={pending}>{pending ? "Saving..." : profile ? "Save profile" : "Create your profile"}</Button>
    </form>
  );
}
