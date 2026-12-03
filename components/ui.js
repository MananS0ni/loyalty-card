"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { post } from "@/lib/client";

export function Cup({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16 11.5h1.5a2.5 2.5 0 0 1 0 5H15.5" /><path d="M8 3.5v3M12 3.5v3" />
    </svg>
  );
}

const PATHS = {
  chat: "M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5z",
  gift: "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C10.5 4 7 3.5 7 6s3 1 5 1zm0 0c1.5-3 5-3.5 5-1s-3 1-5 1z",
  cake: "M4 21h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM4 16c2 1.5 4 1.5 5.3 0 1.4 1.5 4 1.5 5.4 0 1.3 1.5 3.3 1.5 5.3 0M12 12V8M12 5.5c-.8-.8-.8-2 0-3 .8 1 .8 2.2 0 3z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  arrow: "M5 12h14M13 6l6 6-6 6",
  users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4.5-6.5",
  repeat: "M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  check: "M5 12.5l4.5 4.5L19 7",
  logout: "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3",
  reset: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2v2h-2zM18 14h2v2h-2z",
};

export function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Logo({ sub }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="stamp-ink grid h-9 w-9 place-items-center rounded-full bg-brand text-cream shadow-[inset_0_0_0_2px_var(--color-brand),inset_0_0_0_3.5px_var(--color-cream)]" style={{ "--r": "-8deg" }}>
        <Cup className="h-4.5 w-4.5" />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg">Loyalty Card</span>
        {sub && <span className="block text-xs text-muted">{sub}</span>}
      </span>
    </Link>
  );
}

// A rubber-stamp impression: thick rim, shop name round the ring, cup in the middle.
export function InkStamp({ label = "BREW BROS • CAFÉ • AHMEDABAD •", className = "" }) {
  const id = "rim" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 100 100" className={`stamp-ink ${className}`} aria-hidden="true">
      <defs><path id={id} d="M14 50a36 36 0 1 1 72 0a36 36 0 1 1 -72 0" /></defs>
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="5" />
      <circle cx="50" cy="50" r="32" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <text fill="currentColor" fontSize="8.5" letterSpacing="1.2" style={{ fontFamily: "var(--font-bricolage)", fontWeight: 800 }}><textPath href={`#${id}`}>{label}</textPath></text>
      <g transform="translate(29 30.3) scale(1.75)" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16 11.5h1.5a2.5 2.5 0 0 1 0 5H15.5" /><path d="M8 3.5v3M12 3.5v3" />
      </g>
    </svg>
  );
}

// "FREE" style stamp that slams onto a reward
export function SlamStamp({ children, className = "" }) {
  return <span className={`slam stamp-lite inline-block rounded-lg border-[3px] border-current px-2.5 py-1 font-display text-2xl leading-none uppercase ${className}`} style={{ "--r": "-12deg" }} aria-hidden="true">{children}</span>;
}

const TILT = [-9, 6, -3, 11, -6, 3, -12, 7, -2, 9, -5, 4];
const COLS = { 3: 3, 4: 4, 5: 5, 6: 3, 7: 4, 8: 4, 9: 3, 10: 5, 11: 4, 12: 4 };

// The stamp grid. Last slot is the reward. A stamp that turns on re-mounts, so it "thunks" down with the stamp animation.
// `from`: only stamps at or after this index animate (e.g. just the newest one).
export function Stamps({ have, need, size = "h-14 w-14", stagger = false, from = 0, cols, className = "gap-x-3 gap-y-4" }) {
  return (
    <ol className={`grid justify-items-center ${className}`} style={{ gridTemplateColumns: `repeat(${cols || COLS[need] || 4}, minmax(0, 1fr))` }} aria-label={`${have} of ${need} stamps`}>
      {Array.from({ length: need }, (_, i) => {
        const on = i < have, last = i === need - 1, land = on && i >= from;
        return (
          <li key={on ? `on${i}` : `off${i}`} className={`relative grid ${size} place-items-center`} style={{ "--r": `${TILT[i % 12]}deg`, "--d": stagger ? `${(i - from) * 140}ms` : "0ms" }}>
            {on ? (
              <>
                {land && <span className="stamp-ring absolute inset-0 rounded-full border-2 border-dashed border-brand/60" aria-hidden="true" />}
                <span className={`${land ? "stamp-land " : ""}block h-full w-full text-brand`} style={{ opacity: 0.82 + (i % 3) * 0.07 }}>
                  <InkStamp className="h-full w-full" />
                </span>
              </>
            ) : last ? (
              <span className="grid h-full w-full place-items-center rounded-full border-2 border-dashed border-accent bg-accent-soft/70 text-accent">
                <span className="flex flex-col items-center leading-none"><Icon name="gift" className="h-[38%] w-[38%]" /><span className="mt-0.5 font-display text-[0.7rem] uppercase">Free</span></span>
              </span>
            ) : (
              <span className="grid h-full w-full place-items-center rounded-full border-2 border-dashed border-brand/25 font-display text-brand/35">
                <span className="num text-sm">{i + 1}</span>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

// Thin progress bar that fills in on mount.
export function Meter({ have, need, className = "h-2" }) {
  return (
    <span className={`block overflow-hidden rounded-full bg-brand/10 ${className}`}>
      <span className="fill block h-full rounded-full bg-accent" style={{ width: `${(Math.min(have, need) / need) * 100}%` }} />
    </span>
  );
}

export function DemoButton({ className = "", children = "Try the demo" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => { setBusy(true); await post("/api/login", { demo: true }); router.push("/dashboard"); }}
      className={`press inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink bg-brand px-6 py-3 font-semibold text-cream hover:bg-brand-dark disabled:opacity-60 ${className}`}
    >
      {busy ? "Opening…" : children}
    </button>
  );
}

export const btn = "press rounded-xl border-2 border-ink px-5 py-3 font-semibold disabled:opacity-50";
export const input = "w-full rounded-xl border-2 border-line bg-paper px-4 py-3 text-lg outline-none transition placeholder:text-muted/60 focus:border-ink focus:bg-white";
export const card = "rounded-2xl border-2 border-ink bg-paper shadow-[4px_4px_0_var(--color-ink)]";
