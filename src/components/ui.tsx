import type { ButtonHTMLAttributes, ReactNode } from "react";

export const fieldClass =
  "mt-1.5 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-amber-400";

export const labelClass = "text-xs font-medium tracking-wide text-zinc-400";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline";
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  const styles =
    variant === "ghost"
      ? "text-zinc-200 hover:text-white"
      : variant === "outline"
        ? "border border-white/15 text-white hover:border-amber-400"
        : "bg-amber-400 text-zinc-950 hover:bg-amber-300 font-semibold";
  return (
    <button
      className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-sm transition ${styles} disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}

export function Notice({ error, message }: { error?: string; message?: string }) {
  if (!error && !message) return null;
  return (
    <p className={`rounded-lg px-3 py-2 text-sm ${error ? "bg-red-500/10 text-red-300" : "bg-emerald-500/10 text-emerald-300"}`}>
      {error ?? message}
    </p>
  );
}
