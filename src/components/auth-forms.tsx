"use client";

import { useActionState, useState } from "react";
import {
  forgotAction,
  loginAction,
  registerAction,
  resendVerificationAction,
  resetAction,
  verifyEmailAction,
} from "@/server/actions";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { ACCOUNT_TYPES, CATEGORIES, type AccountType } from "@/lib/constants";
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

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, null);
  const [accountType, setAccountType] = useState<AccountType>("practitioner");
  if (state?.message) {
    return (
      <div className="space-y-3">
        <Notice message={state.message} />
        {state.preview && (
          <a href={state.preview} className="block break-all text-sm text-amber-300 underline">
            Verify email address
          </a>
        )}
        <a href="/verify-email" className="block text-sm text-amber-400">
          Request another verification link
        </a>
      </div>
    );
  }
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
      <Field label="Sign up as">
        <select
          name="accountType"
          value={accountType}
          onChange={(event) => {
            const selectedType = ACCOUNT_TYPES.find((type) => type === event.target.value);
            if (selectedType) setAccountType(selectedType);
          }}
          className={fieldClass}
        >
          <option value="practitioner">Practitioner (actor, director, producer, or crew)</option>
          <option value="fan">Fan</option>
        </select>
      </Field>
      {accountType === "practitioner" && (
        <Field label="Your practitioner role">
          <select name="practitionerType" required defaultValue="Actor" className={fieldClass}>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </Field>
      )}
      <Field label="State in Nigeria">
        <select name="state" required defaultValue="" className={fieldClass}>
          <option value="" disabled>Select your state</option>
          {NIGERIAN_STATES.map((state) => (
            <option key={state} value={state}>{state}</option>
          ))}
        </select>
      </Field>
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Creating account..." : "Join The Hub"}</Button>
    </form>
  );
}

export function VerifyEmailForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(verifyEmailAction, null);
  return (
    <div className="space-y-4">
      <Notice error={state?.error} message={state?.message} />
      {state?.message ? (
        <a href="/login" className="text-sm text-amber-400">Continue to sign in</a>
      ) : (
        <form action={action}>
          <input type="hidden" name="token" value={token} />
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Verifying..." : "Verify email address"}
          </Button>
        </form>
      )}
    </div>
  );
}

export function ResendVerificationForm() {
  const [state, action, pending] = useActionState(resendVerificationAction, null);
  return (
    <form action={action} className="space-y-4">
      <Notice error={state?.error} message={state?.message} />
      {state?.preview && (
        <a href={state.preview} className="block break-all text-sm text-amber-300 underline">
          Verify email address
        </a>
      )}
      <Field label="Email">
        <input name="email" type="email" required className={fieldClass} placeholder="you@example.com" />
      </Field>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Sending..." : "Send verification link"}
      </Button>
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
