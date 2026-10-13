"use client";

import { useState } from "react";
import { initials } from "@/lib/format";

export function Portrait({ src, name, className = "" }: { src?: string | null; name: string; className?: string }) {
  const [failed, setFailed] = useState(!src);
  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-zinc-800 text-2xl font-semibold text-amber-400 ${className}`}>
        {initials(name)}
      </div>
    );
  }
  return <img src={src!} alt="" className={`object-cover ${className}`} onError={() => setFailed(true)} />;
}
