"use client";

import { useActionState } from "react";
import { forgotAction, loginAction, registerAction, resetAction } from "@/server/actions";
import { AFRICAN_COUNTRIES } from "@/lib/countries";
import { Button, Field, Notice, fieldClass } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="space-y-4">
      <Notice error={state?.error} />
      <Field label="Email">
        <input name="email" type="email" required className={fieldClass} placeholder="you@example.com" />
      </Field>
      <Field label="Password">
        <input name="password" type="password" required className={fieldClass} placeholder="••••••••" />
      </Field>
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Signing in..." : "Sign In"}</Button>
    </form>
  );
}

export function RegisterForm({ countryCode }: { countryCode: string }) {
  const [state, action, pending] = useActionState(registerAction, null);
  return (
    <form action={action} className="space-y-4">
      <Notice error={state?.error} />
      <Field label="Full name">
        <input name="name" required className={fieldClass} placeholder="Your name" />
      </Field>
      <Field label="Email">
        <input name="email" type="email" required className={fieldClass} placeholder="you@example.com" />
      </Field>
      <Field label="Password">
        <input name="password" type="password" required minLength={8} className={fieldClass} />
      </Field>
      <Field label="Country">
        <select name="countryCode" defaultValue={countryCode} className={fieldClass}>
          {AFRICAN_COUNTRIES.map((country) => (
            <option key={country.code} value={country.code}>{country.name}</option>
          ))}
        </select>
      </Field>
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Creating account..." : "Join The Hub"}</Button>
    </form>
  );
}

export function ForgotForm({ origin }: { origin: string }) {
  const [state, action, pending] = useActionState(forgotAction, null);
  return (
    <form action={action} className="space-y-4">
      <Notice error={state?.error} message={state?.message} />
      {state?.preview && <p className="break-all text-xs text-amber-300">{state.preview}</p>}
      <input type="hidden" name="origin" value={origin} />
      <Field label="Email">
        <input name="email" type="email" required className={fieldClass} />
      </Field>
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Sending..." : "Send reset link"}</Button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetAction, null);
  return (
    <form action={action} className="space-y-4">
      <Notice error={state?.error} />
      <input type="hidden" name="token" value={token} />
      <Field label="New password">
        <input name="password" type="password" required minLength={8} className={fieldClass} />
      </Field>
      <Button type="submit" disabled={pending} className="w-full">Update password</Button>
    </form>
  );
}
