"use client";
import { Suspense, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { ago, usePoll, waLink } from "@/lib/client";
import { Cup, Icon, Meter, Stamps } from "@/components/ui";

const backdrop = "bg-[radial-gradient(120%_60%_at_50%_0%,#ecd6b0_0%,transparent_65%)]";

// useParams() needs a Suspense boundary under Cache Components.
export default function Page() {
  return <Suspense><StampCard /></Suspense>;
}

function StampCard() {
  const phone = useParams().phone;
  const [c, error] = usePoll(`/api/shop?phone=${encodeURIComponent(phone)}`, 8000);
  const shown = useRef(false); // stamps stagger in on first open only; later stamps land one by one
  useEffect(() => { if (c?.rule) shown.current = true; }, [c]);

  if (!c) return (
    <main className={`flex-1 px-5 py-6 ${backdrop}`}>
      <div className="mx-auto mt-12 h-96 max-w-md animate-pulse rounded-[2rem] bg-paper/70 motion-reduce:animate-none" aria-label="Opening your card" />
    </main>
  );
  if (!c.rule) return (
    <main className={`flex-1 px-5 py-16 ${backdrop}`}>
      <div className="mx-auto max-w-md rounded-[2rem] border border-line bg-paper p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-dashed border-brand/30 text-brand/50"><Cup className="h-7 w-7" /></span>
        <h1 className="mt-4 font-display text-2xl font-semibold">{error}</h1>
        <p className="mt-2 text-muted">Check the number, or start a new card in a few seconds.</p>
        <a href="/join" className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand px-5 py-3 font-medium text-cream">Get a stamp card <Icon name="arrow" className="h-4 w-4" /></a>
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
            <span className="block font-display text-lg font-semibold">{c.shop.name}</span>
            <span className="block text-sm text-muted">{c.shop.area}, {c.shop.city}</span>
          </span>
        </header>

        <section className="grain mt-5 overflow-hidden rounded-[2rem] border border-line bg-paper shadow-[0_30px_60px_-30px_rgb(70_40_15/0.55)]">
          <div className="relative overflow-hidden bg-brand px-6 pt-6 pb-7 text-cream">
            <Cup className="pointer-events-none absolute -right-6 -bottom-8 h-40 w-40 text-cream/[0.07]" />
            <p className="text-sm text-cream/65">Stamp card · 1 stamp per visit</p>
            <h1 className="mt-1 font-display text-[2rem] leading-tight font-semibold">{c.name ? <>{c.name}&rsquo;s <i className="font-normal">card</i></> : "Your card"}</h1>
            <p className="num mt-1 text-xs tracking-wide text-cream/50">Card ending {phone.slice(-4)}</p>
          </div>
          <div className="border-t-2 border-dashed border-line" />

          <div className="px-5 pt-7 pb-6 sm:px-7">
            <Stamps have={c.stamps} need={c.rule.stamps} size="h-[4.25rem] w-[4.25rem]" stagger={stagger} />

            <div className="mt-7 flex items-end justify-between gap-4">
              <p className="font-display leading-none"><span className="num text-5xl font-semibold">{c.stamps}</span><span className="num text-2xl text-muted"> / {c.rule.stamps}</span></p>
              <p className="pb-1 text-right text-sm text-muted">
                {left === 1 ? <b className="text-ink">Just 1 more visit</b> : <><b className="num text-ink">{left}</b> more visits</>}<br />for a <b className="text-accent">{c.rule.reward.toLowerCase()}</b>
              </p>
            </div>
            <Meter have={c.stamps} need={c.rule.stamps} className="mt-4 h-2.5" />
          </div>
        </section>

        {c.ready > 0 && (
          <div key={c.earned} role="status" className="pop ticket shine mt-4 flex items-center gap-4 rounded-3xl bg-accent px-7 py-5 text-cream shadow-[0_20px_40px_-24px_var(--color-accent)]">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cream/15"><Icon name="gift" className="h-6 w-6" /></span>
            <span className="min-w-0">
              <span className="block text-sm text-cream/80">{c.ready === 1 ? "Reward unlocked" : `${c.ready} rewards unlocked`}</span>
              <span className="block font-display text-xl leading-snug font-semibold">{c.rule.reward}</span>
              <span className="block text-sm text-cream/80">Show this screen at the counter to claim it.</span>
            </span>
          </div>
        )}

        <dl className="mt-4 grid grid-cols-3 divide-x divide-line rounded-3xl border border-line bg-paper/80 py-4 text-center">
          {[["Visits", c.visits], ["Rewards earned", c.earned], ["Last visit", ago(c.last)]].map(([k, v]) => (
            <div key={k} className="px-2">
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="num mt-1 font-display text-lg font-semibold first-letter:uppercase">{v}</dd>
            </div>
          ))}
        </dl>

        <a href={waLink(`My stamp card at ${c.shop.name}: ${c.stamps}/${c.rule.stamps} stamps. Open it here: ${link}`)} target="_blank" rel="noopener noreferrer"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-wa py-4 text-lg font-medium text-white shadow-[0_12px_24px_-14px_var(--color-wa)] transition hover:bg-[#187540] active:scale-[0.98]">
          <Icon name="chat" /> Save my card on WhatsApp
        </a>
        <p className="mt-2 text-center text-sm text-muted">Send the link to yourself so it&apos;s always one tap away.</p>

        <p className="mt-8 flex items-start gap-3 rounded-2xl bg-brand-soft/70 px-4 py-3 text-sm text-brand-dark">
          <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0" />
          At the counter, just say your mobile number. This card updates by itself when you get a stamp.
        </p>
      </div>
    </main>
  );
}
