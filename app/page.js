import Link from "next/link";
import { Cup, DemoButton, Logo, Stamps } from "@/components/ui";

const steps = [
  ["Scan the counter QR", "The customer scans, types their mobile number and gets a stamp card on their phone. No app, no paper card to lose."],
  ["Stamp at billing", "Staff type the number and tap Add stamp. The card on the customer's phone fills up by itself."],
  ["Reward and remind", "Every 6th visit earns the reward. Regulars who stop coming get a friendly WhatsApp nudge with one tap."],
];

const features = [
  ["Add a stamp in 2 seconds", "By mobile number at the counter. New numbers get a card automatically."],
  ["Your own reward rules", "Stamps needed, reward name and birthday offer. Change them any time."],
  ["Customer list", "Visits, last visit and stamp progress for everyone, searchable by name or number."],
  ["“We miss you” list", "Customers not seen for 30+ days, each with a ready WhatsApp message."],
  ["Birthday offers", "This week's birthdays with a ready message for your birthday treat."],
  ["Simple numbers", "Repeat customers, rewards given and rewards waiting to be claimed."],
];

function PhoneMock() {
  return (
    <div className="w-72 shrink-0 rounded-[2.5rem] border-[10px] border-ink bg-cream p-4 shadow-xl">
      <p className="text-xs font-medium">Brew Bros Café</p>
      <div className="mt-3 rounded-3xl bg-brand p-4 text-cream">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-semibold">Riya&apos;s card</p>
          <Cup className="h-6 w-6 text-cream/60" />
        </div>
        <div className="mt-3 rounded-2xl bg-cream p-4 text-ink">
          <Stamps have={4} need={6} size="h-11 w-11" />
          <p className="mt-3 text-center text-sm"><b>4 of 6</b> stamps</p>
          <p className="text-center text-xs text-muted">2 more visits for a <b className="text-accent">free coffee</b></p>
        </div>
      </div>
      <div className="mt-3 rounded-xl bg-wa py-2.5 text-center text-xs font-medium text-white">Save my card on WhatsApp</div>
    </div>
  );
}

function MessageMock() {
  return (
    <div className="hidden max-w-xs space-y-3 sm:block">
      <div className="rounded-2xl rounded-tl-sm bg-[#e7f7df] p-4 text-sm leading-relaxed shadow-sm">
        Hi Parth, it&apos;s been a while! We miss you at Brew Bros Café. You have 5/6 stamps, just 1 more for a free coffee. See you soon?
      </div>
      <p className="pl-1 text-xs text-muted">Ready-made message from the “We miss you” list, sent from your own WhatsApp.</p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-3 z-10 mx-auto mt-3 flex w-[calc(100%-2rem)] max-w-5xl items-center justify-between rounded-full border border-line bg-white/95 px-4 py-2">
        <Logo />
        <nav className="flex items-center gap-5 text-sm">
          <a href="#how" className="hidden text-muted hover:text-ink sm:inline">How it works</a>
          <a href="#features" className="hidden text-muted hover:text-ink sm:inline">For owners</a>
          <DemoButton className="px-4 py-2 text-sm" />
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-16 pb-10 text-center sm:pt-24">
          <h1 className="mx-auto max-w-3xl font-display text-4xl font-semibold tracking-tight sm:text-6xl">Turn first-time visitors into regulars.</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
            A digital stamp card for cafés, salons and bakeries. Customers keep it on their phone, you stamp it by mobile number, and WhatsApp brings back the ones who drift away.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <DemoButton>Try the owner demo</DemoButton>
            <Link href="/join" className="rounded-full border border-brand/40 px-6 py-3 font-medium text-brand transition-colors hover:bg-brand-soft">Get a card as a customer</Link>
          </div>
          <p className="mt-3 text-sm text-muted">The demo runs on sample data for a fictional café, Brew Bros Café in Ahmedabad.</p>
        </section>

        <section className="mx-auto flex max-w-5xl items-center justify-center gap-10 px-4 pb-20">
          <PhoneMock />
          <MessageMock />
        </section>

        <section id="how" className="border-t border-line bg-white">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="font-display text-3xl font-semibold">How it works</h2>
            <ol className="mt-8 grid gap-8 sm:grid-cols-3">
              {steps.map(([t, d], i) => (
                <li key={t} className="border-l-2 border-accent pl-4">
                  <p className="num text-sm font-semibold text-accent">Step {i + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold">{t}</h3>
                  <p className="mt-1 text-muted">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="font-display text-3xl font-semibold">What the owner gets</h2>
          <p className="mt-2 max-w-xl text-muted">One screen at the counter. Works on the billing PC, a tablet or the owner&apos;s phone.</p>
          <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {features.map(([t, d]) => (
              <div key={t} className="border-t border-line pt-4">
                <dt className="font-semibold">{t}</dt>
                <dd className="mt-1 text-muted">{d}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-12 flex flex-wrap items-center gap-4">
            <DemoButton>Open the dashboard</DemoButton>
            <p className="text-sm text-muted">No app download and no paid SMS: messages go out as WhatsApp links from your own number.</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 px-4 py-6 text-sm text-muted">
          <span>Loyalty Card, a portfolio demo.</span>
          <a href="https://manan-soni.vercel.app" className="hover:text-ink">Built by Manan Soni</a>
        </div>
      </footer>
    </>
  );
}
