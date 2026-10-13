"use client";

import { useActionState } from "react";
import { applyAction, commentAction, contactAction, rateAction } from "@/server/actions";
import { Button, Field, Notice, fieldClass } from "./ui";

const scores = [1, 2, 3, 4, 5];

export function RatingForm({ practitionerId }: { practitionerId: string }) {
  const [state, action, pending] = useActionState(rateAction, null);
  return (
    <form action={action} className="space-y-3 rounded-2xl border border-white/10 bg-zinc-900/50 p-4">
      <h3 className="font-display text-lg">Rate this professional</h3>
      <Notice error={state?.error} message={state?.message} />
      <input type="hidden" name="practitionerId" value={practitionerId} />
      <div className="grid grid-cols-2 gap-3">
        {["professionalism", "skillLevel", "collaboration", "overall"].map((name) => (
          <Field key={name} label={name === "skillLevel" ? "Skill level" : name[0].toUpperCase() + name.slice(1)}>
            <select name={name} defaultValue={5} className={fieldClass}>
              {scores.map((score) => <option key={score} value={score}>{score}</option>)}
            </select>
          </Field>
        ))}
      </div>
      <Field label="Review">
        <textarea name="review" rows={3} className={fieldClass} placeholder="Write a brief review (optional)" />
      </Field>
      <Button type="submit" disabled={pending}>Save rating</Button>
    </form>
  );
}

export function CommentForm({ targetType, targetId }: { targetType: "practitioner" | "news"; targetId: string }) {
  const [state, action, pending] = useActionState(commentAction, null);
  return (
    <form action={action} className="space-y-3">
      <Notice error={state?.error} message={state?.message} />
      <input type="hidden" name="targetType" value={targetType} />
      <input type="hidden" name="targetId" value={targetId} />
      <textarea name="body" required minLength={2} rows={3} className={fieldClass} placeholder="Share your reaction, thoughts, or constructive feedback..." />
      <label className="flex items-center gap-2 text-sm text-zinc-400">
        <input type="checkbox" name="constructive" /> Mark as constructive critique
      </label>
      <Button type="submit" disabled={pending}>Post</Button>
    </form>
  );
}

export function ApplyForm({ auditionId }: { auditionId: string }) {
  const [state, action, pending] = useActionState(applyAction, null);
  return (
    <form action={action} className="space-y-3">
      <Notice error={state?.error} message={state?.message} />
      <input type="hidden" name="auditionId" value={auditionId} />
      <Field label="Note to casting">
        <textarea name="note" rows={4} className={fieldClass} placeholder="Role, availability, and a link to your reel" />
      </Field>
      <Button type="submit" disabled={pending}>Apply now</Button>
    </form>
  );
}

export function ContactForm() {
  const [state, action, pending] = useActionState(contactAction, null);
  return (
    <form action={action} className="space-y-4">
      <Notice error={state?.error} message={state?.message} />
      <Field label="Name *">
        <input name="name" required className={fieldClass} />
      </Field>
      <Field label="Email *">
        <input name="email" type="email" required className={fieldClass} />
      </Field>
      <Field label="Subject">
        <input name="subject" className={fieldClass} placeholder="What is this about?" />
      </Field>
      <Field label="Message *">
        <textarea name="message" required minLength={10} rows={6} className={fieldClass} placeholder="Tell us more..." />
      </Field>
      <Button type="submit" disabled={pending}>{pending ? "Sending..." : "Send message"}</Button>
    </form>
  );
}
