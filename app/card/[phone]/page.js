"use client";
import { Suspense } from "react";
import { useParams } from "next/navigation";
import { ago, usePoll, waLink } from "@/lib/client";
import { Cup, Stamps } from "@/components/ui";

// useParams() needs a Suspense boundary under Cache Components.
export default function Page() {
  return <Suspense><StampCard /></Suspense>;
}

function StampCard() {
  const phone = useParams().phone;
  const [c, error] = usePoll(`/api/shop?phone=${encodeURIComponent(phone)}`, 8000);

  if (!c) return <main className="grid flex-1 place-items-center text-muted">Opening your card…</main>;
  if (!c.rule) return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 py-16 text-center">
      <p className="text-lg">{error}</p>
      <a href="/join" className="mt-4 inline-block font-medium text-brand underline">Get a stamp card</a>
    </main>
  );

  const left = c.rule.stamps - c.stamps;
  const link = typeof location !== "undefined" ? location.href : "";

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 py-6">
      <header className="flex items-center justify-between text-sm">
        <span className="font-medium">{c.shop.name}</span>
        <span className="text-muted">{c.shop.area}, {c.shop.city}</span>
      </header>

      <section className="mt-5 rounded-3xl bg-brand p-6 text-cream shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-cream/70">Stamp card</p>
            <h1 className="font-display text-2xl font-semibold">{c.name ? `${c.name}'s card` : "Your card"}</h1>
          </div>
          <Cup className="h-8 w-8 text-cream/60" />
        </div>
        <div className="mt-6 rounded-2xl bg-cream p-5 text-ink">
          <Stamps have={c.stamps} need={c.rule.stamps} />
          <p className="mt-5 text-center text-lg"><b className="num">{c.stamps} of {c.rule.stamps}</b> stamps</p>
          <p className="text-center text-muted">
            {left === 1 ? "Just 1 more visit" : `${left} more visits`} for a <b className="text-accent">{c.rule.reward.toLowerCase()}</b>
          </p>
        </div>
      </section>

      {c.ready > 0 && (
        <div role="status" className="mt-4 rounded-2xl border-2 border-accent bg-white p-4">
          <p className="text-lg font-semibold text-accent">{c.ready === 1 ? "You have a reward waiting" : `You have ${c.ready} rewards waiting`}</p>
          <p className="text-muted">{c.rule.reward}. Show this screen at the counter to claim it.</p>
        </div>
      )}

      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[["Visits", c.visits], ["Rewards earned", c.earned], ["Last visit", ago(c.last)]].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-line bg-white px-2 py-3">
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="num mt-1 text-lg font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8">
        <a href={waLink(`My stamp card at ${c.shop.name}: ${c.stamps}/${c.rule.stamps} stamps. Open it here: ${link}`)} target="_blank" rel="noopener noreferrer"
          className="flex w-full items-center justify-center rounded-xl bg-wa py-4 text-lg font-medium text-white transition-colors hover:bg-[#187540]">
          Save my card on WhatsApp
        </a>
        <p className="mt-2 text-center text-sm text-muted">Send the link to yourself or a friend so it&apos;s always one tap away.</p>
        <p className="mt-6 text-center text-sm text-muted">At the counter, just say your mobile number. This page updates by itself when you get a stamp.</p>
      </section>
    </main>
  );
}
