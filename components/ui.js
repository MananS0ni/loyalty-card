"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/client";

export function Cup({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16 11.5h1.5a2.5 2.5 0 0 1 0 5H15.5" /><path d="M8 3.5v3M12 3.5v3" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-cream"><Cup className="h-4.5 w-4.5" /></span>
      Loyalty Card
    </Link>
  );
}

// The stamp grid. Last slot is the reward.
export function Stamps({ have, need, size = "h-14 w-14" }) {
  return (
    <ol className="grid grid-cols-3 justify-items-center gap-3" aria-label={`${have} of ${need} stamps`}>
      {Array.from({ length: need }, (_, i) => {
        const on = i < have, last = i === need - 1;
        return (
          <li key={i} className={`grid ${size} place-items-center rounded-full border-2 ${on ? "border-brand bg-brand text-cream" : last ? "border-dashed border-accent text-accent" : "border-dashed border-brand/30 text-brand/40"}`}>
            {on ? <Cup className="h-1/2 w-1/2" /> : last ? <span className="text-xs font-semibold">Free</span> : <span className="num text-sm">{i + 1}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export function DemoButton({ className = "", children = "Try the demo" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => { setBusy(true); await post("/api/login", { demo: true }); router.push("/dashboard"); }}
      className={`rounded-full bg-brand px-6 py-3 font-medium text-cream transition-colors hover:bg-brand-dark disabled:opacity-60 ${className}`}
    >
      {busy ? "Opening…" : children}
    </button>
  );
}

export const btn = "rounded-xl px-5 py-3 font-medium transition-colors disabled:opacity-50";
export const input = "w-full rounded-xl border border-line bg-white px-4 py-3 text-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
export const card = "rounded-2xl border border-line bg-white";
