"use client";

import { useActionState } from "react";
import { auditionAction, newsAction } from "@/server/actions";
import { AFRICAN_COUNTRIES } from "@/lib/countries";
import { AUDITION_STATUSES, NEWS_CATEGORIES, PRODUCTION_TYPES } from "@/lib/constants";
import { Button, Field, Notice, fieldClass } from "./ui";

export function AuditionForm({ countryCode, email }: { countryCode: string; email: string }) {
  const [state, action, pending] = useActionState(auditionAction, null);
  return (
    <form action={action} className="grid gap-4">
      <Notice error={state?.error} />
      <Field label="Audition title"><input name="title" required className={fieldClass} /></Field>
      <Field label="Production title"><input name="productionTitle" required className={fieldClass} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type">
          <select name="productionType" className={fieldClass}>{PRODUCTION_TYPES.map((type) => <option key={type}>{type}</option>)}</select>
        </Field>
        <Field label="Status">
          <select name="status" className={fieldClass}>{AUDITION_STATUSES.map((status) => <option key={status}>{status}</option>)}</select>
        </Field>
      </div>
      <Field label="Location"><input name="location" required className={fieldClass} /></Field>
      <Field label="Country">
        <select name="countryCode" defaultValue={countryCode} className={fieldClass}>
          {AFRICAN_COUNTRIES.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
        </select>
      </Field>
      <label className="flex items-center gap-2 text-sm text-zinc-300"><input type="checkbox" name="isOnline" /> Online / self-tape welcome</label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Audition date"><input name="auditionDate" type="date" className={fieldClass} /></Field>
        <Field label="Deadline"><input name="deadline" type="date" className={fieldClass} /></Field>
      </div>
      <Field label="Roles"><input name="roles" required className={fieldClass} placeholder="Comma-separated roles" /></Field>
      <Field label="Description"><textarea name="description" required minLength={20} rows={5} className={fieldClass} /></Field>
      <Field label="Requirements"><textarea name="requirements" rows={3} className={fieldClass} /></Field>
      <Field label="Producer"><input name="producerName" className={fieldClass} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contact email"><input name="contactEmail" type="email" required defaultValue={email} className={fieldClass} /></Field>
        <Field label="Contact phone"><input name="contactPhone" className={fieldClass} /></Field>
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Publishing..." : "Publish audition"}</Button>
    </form>
  );
}

export function NewsForm({ countryCode }: { countryCode: string }) {
  const [state, action, pending] = useActionState(newsAction, null);
  return (
    <form action={action} className="grid gap-4">
      <Notice error={state?.error} />
      <Field label="Title"><input name="title" required className={fieldClass} /></Field>
      <Field label="Category">
        <select name="category" className={fieldClass}>{NEWS_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select>
      </Field>
      <Field label="Country">
        <select name="countryCode" defaultValue={countryCode} className={fieldClass}>
          {AFRICAN_COUNTRIES.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
        </select>
      </Field>
      <Field label="Excerpt"><textarea name="excerpt" required rows={3} className={fieldClass} /></Field>
      <Field label="Cover image URL"><input name="coverImage" className={fieldClass} /></Field>
      <Field label="Story"><textarea name="content" required rows={10} className={fieldClass} placeholder="Markdown supported: ## headings, **bold**, - lists" /></Field>
      <Button type="submit" disabled={pending}>Publish story</Button>
    </form>
  );
}
