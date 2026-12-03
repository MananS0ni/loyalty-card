"use client";
import { Suspense, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { ago, usePoll, waLink } from "@/lib/client";
import { Cup, Icon, Meter, SlamStamp, Stamps } from "@/components/ui";

const backdrop = "grain overflow-x-clip bg-kraft";

// useParams() needs a Suspense boundary under Cache Components.
export default function Page() {
  return <Suspense><StampCard /></Suspense>;
}

function StampCard() {
  const phone = useParams().phone;
  const [c, error] = usePoll(`/api/shop?phone=${encodeURIComponent(phone)}`, 8000);
  const shown = useRef(false); // stamps stagger in on first open only; later stamps land one by one
  useEffect(() => { if (c?.rule) shown.current = true; }, [c]);
  // The whole card jolts as a new stamp hits it
  const cardRef = useRef(null), prev = useRef(null);
  useEffect(() => {
    if (c?.stamps == null) return;
    if (prev.current != null && c.stamps > prev.current && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      cardRef.current?.animate([{ transform: "rotate(-1deg)" }, { transform: "rotate(-1deg) translateY(4px) scale(0.99)", offset: 0.3 }, { transform: "rotate(-1deg)" }], { duration: 380, delay: 230 });
    prev.current = c.stamps;
  }, [c?.stamps]);

  if (!c) return (
    <main className={`flex-1 px-5 py-6 ${backdrop}`}>
      <div className="mx-auto mt-12 h-96 max-w-md animate-pulse rounded-2xl bg-paper/70 motion-reduce:animate-none" aria-label="Opening your card" />
    </main>
  );
  if (!c.rule) return (
    <main className={`flex-1 px-5 py-16 ${backdrop}`}>
      <div className="mx-auto max-w-md rounded-2xl border-2 border-ink bg-paper p-8 text-center shadow-[5px_5px_0_var(--color-ink)]">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-dashed border-brand/30 text-brand/50"><Cup className="h-7 w-7" /></span>
        <h1 className="mt-4 font-display text-2xl">{error}</h1>
        <p className="mt-2 text-muted">Check the number, or start a new card in a few seconds.</p>
        <a href="/join" className="press mt-6 inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-brand px-5 py-3 font-semibold text-cream">Get a stamp card <Icon name="arrow" className="h-4 w-4" /></a>
      </div>
    </main>
  );

  const left = c.rule.stamps - c.stamps;
  const link = typeof location !== "undefined" ? location.href : "";
  const stagger = !shown.current;

  return (
    <main className={`flex-1 ${backdrop}`}>
      <div className="mx-auto w-full max-w-md px-4 pt-5 pb-10 sm:pt-10">
        <header className="flex items-center gap-3 px-1">
          <span className="stamp-ink grid h-10 w-10 place-items-center rounded-full bg-brand text-cream shadow-[inset_0_0_0_2px_var(--color-brand),inset_0_0_0_3.5px_var(--color-cream)]" style={{ "--r": "-8deg" }}><Cup className="h-5 w-5" /></span>
          <span className="leading-tight">
            <span className="block font-display text-lg">{c.shop.name}</span>
            <span className="block text-sm text-brand/70">{c.shop.area}, {c.shop.city}</span>
          </span>
        </header>

        <section ref={cardRef} className="grain mt-5 rotate-[-1deg] overflow-hidden rounded-2xl border-2 border-ink bg-paper shadow-[6px_6px_0_var(--color-ink)]">
          <div className="relative px-6 pt-6 pb-5 text-brand">
            <div className="flex items-center justify-between text-xs font-semibold uppercase">
              <span>Stamp card</span><span className="num">No. {phone.slice(-4)}</span>
            </div>
            <h1 className="mt-3 font-display text-[2.6rem] leading-[0.95]">{c.name ? <>{c.name}&rsquo;s <span className="text-accent">card</span></> : "Your card"}</h1>
            <p className="mt-2 text-sm text-brand/70">1 stamp per visit. Fill it up, coffee&apos;s on us.</p>
          </div>
          <div className="mx-6 border-t-[3px] border-double border-brand/40" />

          <div className="px-5 pt-7 pb-6 sm:px-7">
            <Stamps have={c.stamps} need={c.rule.stamps} size="h-[4.25rem] w-[4.25rem]" stagger={stagger} />

            <div className="mt-7 flex items-end justify-between gap-4">
              <p className="font-display leading-none"><span className="num text-6xl">{c.stamps}</span><span className="num text-2xl text-muted"> / {c.rule.stamps}</span></p>
              <p className="pb-1 text-right text-sm text-muted">
                {left === 1 ? <b className="text-ink">Just 1 more visit</b> : <><b className="num text-ink">{left}</b> more visits</>}<br />for a <b className="text-accent">{c.rule.reward.toLowerCase()}</b>
              </p>
            </div>
            <Meter have={c.stamps} need={c.rule.stamps} className="mt-4 h-2.5" />
          </div>
        </section>

        {c.ready > 0 && (
          <div key={c.earned} role="status" className="pop mt-6"><div className="wiggle ticket relative flex items-center gap-4 rounded-2xl bg-accent px-7 py-5 text-cream">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-cream/60"><Icon name="gift" className="h-6 w-6" /></span>
            <span className="min-w-0 pr-16">
              <span className="block text-sm font-semibold text-cream/85">{c.ready === 1 ? "Reward unlocked" : `${c.ready} rewards unlocked`}</span>
              <span className="block font-display text-2xl leading-tight">{c.rule.reward}</span>
              <span className="block text-sm text-cream/85">Show this screen at the counter to claim it.</span>
            </span>
            <SlamStamp className="absolute top-3 right-6 text-cream">Free</SlamStamp>
          </div></div>
        )}

        <dl className="mt-6 grid grid-cols-3 divide-x-2 divide-dashed divide-line rounded-2xl border-2 border-ink bg-paper py-4 text-center">
          {[["Visits", c.visits], ["Rewards earned", c.earned], ["Last visit", ago(c.last)]].map(([k, v]) => (
            <div key={k} className="px-2">
              <dt className="text-xs font-semibold text-muted uppercase">{k}</dt>
              <dd className="num mt-1 font-display text-xl first-letter:uppercase">{v}</dd>
            </div>
          ))}
        </dl>

        <a href={waLink(`My stamp card at ${c.shop.name}: ${c.stamps}/${c.rule.stamps} stamps. Open it here: ${link}`)} target="_blank" rel="noopener noreferrer"
          className="press mt-6 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-wa py-4 text-lg font-semibold text-white hover:bg-[#187540]">
          <Icon name="chat" /> Save my card on WhatsApp
        </a>
        <p className="mt-2 text-center text-sm text-brand-dark/75">Send the link to yourself so it&apos;s always one tap away.</p>

        <p className="mt-8 flex items-start gap-3 rounded-xl border-2 border-dashed border-brand/40 px-4 py-3 text-sm text-brand-dark">
          <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0" />
          At the counter, just say your mobile number. This card updates by itself when you get a stamp.
        </p>
      </div>
    </main>
  );
}
