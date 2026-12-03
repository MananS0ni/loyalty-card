import Link from "next/link";
import { Cup, DemoButton, Icon, Logo, Meter, Stamps } from "@/components/ui";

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
    <div className="relative w-72 shrink-0 rotate-[-2deg] rounded-[2.75rem] bg-ink p-2.5 shadow-[8px_8px_0_rgb(36_23_15/0.35)]">
      <div className="overflow-hidden rounded-[2.2rem] bg-cream px-4 pt-6 pb-5">
        <p className="flex items-center gap-2 text-xs font-medium"><span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-cream"><Cup className="h-3.5 w-3.5" /></span>Brew Bros Café</p>
        <div className="grain mt-3 rotate-[-1deg] overflow-hidden rounded-xl border-2 border-ink bg-paper">
          <div className="px-4 pt-3 pb-2 text-brand">
            <p className="text-[0.6rem] font-semibold uppercase">Stamp card</p>
            <p className="font-display text-2xl leading-none">Riya&rsquo;s <span className="text-accent">card</span></p>
          </div>
          <div className="mx-4 border-t-[3px] border-double border-brand/40" />
          <div className="px-4 pt-4 pb-4">
            <Stamps have={4} need={6} size="h-12 w-12" stagger />
            <p className="mt-4 font-display"><span className="text-3xl">4</span><span className="text-muted"> / 6</span></p>
            <p className="text-xs text-muted">2 more visits for a <b className="text-accent">free coffee</b></p>
            <Meter have={4} need={6} className="mt-2 h-1.5" />
          </div>
        </div>
        <div className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border-2 border-ink bg-wa py-2 text-xs font-semibold text-white"><Icon name="chat" className="h-3.5 w-3.5" />Save my card on WhatsApp</div>
      </div>
    </div>
  );
}

function MessageMock() {
  return (
    <div className="hidden max-w-xs space-y-3 md:block">
      <p className="flex items-center gap-2 text-sm text-brand-dark/80"><Icon name="clock" className="h-4 w-4" />Parth, last visit 38 days ago</p>
      <div className="rise relative rounded-2xl rounded-tl-md border-2 border-ink bg-bubble p-4 text-sm leading-relaxed shadow-[4px_4px_0_var(--color-ink)]" style={{ "--d": "900ms" }}>
        Hi Parth, it&apos;s been a while! We miss you at Brew Bros Café. You have 5/6 stamps, just 1 more for a free coffee. See you soon?
      </div>
      <p className="pl-1 text-xs text-brand-dark/70">Ready-made message from the “We miss you” list, sent from your own WhatsApp.</p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-3 z-10 mx-auto mt-3 flex w-[calc(100%-2rem)] max-w-5xl items-center justify-between rounded-full border-2 border-ink bg-paper py-2 pr-2 pl-3 shadow-[3px_3px_0_var(--color-ink)]">
        <Logo />
        <nav className="flex items-center gap-5 text-sm">
          <a href="#how" className="hidden text-muted hover:text-ink sm:inline">How it works</a>
          <a href="#features" className="hidden text-muted hover:text-ink sm:inline">For owners</a>
          <DemoButton className="px-4 py-2 text-sm" />
        </nav>
      </header>

      <main className="-mt-16 flex-1">
        <div className="grain bg-kraft pt-16">
        <section className="mx-auto max-w-5xl px-4 pt-16 pb-10 text-center sm:pt-24">
          <h1 className="rise mx-auto max-w-4xl font-display text-6xl leading-[0.92] text-brand sm:text-8xl">Turn first-time visitors into <span className="text-accent">regulars.</span></h1>
          <p className="rise mx-auto mt-6 max-w-xl text-lg text-brand-dark/80" style={{ "--d": "120ms" }}>
            A digital stamp card for cafés, salons and bakeries. Customers keep it on their phone, you stamp it by mobile number, and WhatsApp brings back the ones who drift away.
          </p>
          <div className="rise mt-8 flex flex-wrap justify-center gap-3" style={{ "--d": "220ms" }}>
            <DemoButton>Try the owner demo <Icon name="arrow" className="h-4 w-4" /></DemoButton>
            <Link href="/join" className="press rounded-full border-2 border-ink bg-paper px-6 py-3 font-semibold text-brand hover:bg-brand-soft">Get a card as a customer</Link>
          </div>
          <p className="mt-4 text-sm text-brand-dark/70">The demo runs on sample data for a fictional café, Brew Bros Café in Ahmedabad.</p>
        </section>

        <section className="mx-auto flex max-w-5xl items-center justify-center gap-14 px-4 pt-4 pb-24">
          <PhoneMock />
          <MessageMock />
        </section>
        </div>

        <section id="how" className="grain border-y-2 border-ink bg-paper">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="font-display text-5xl text-brand">How it <span className="text-accent">works</span></h2>
            <ol className="mt-8 grid gap-8 sm:grid-cols-3">
              {steps.map(([t, d], i) => (
                <li key={t}>
                  <span className="stamp-ink num grid h-11 w-11 place-items-center rounded-full bg-accent font-display text-lg text-cream shadow-[inset_0_0_0_2px_var(--color-accent),inset_0_0_0_4px_var(--color-paper)]" style={{ "--r": `${[-6, 4, -3][i]}deg` }}>{i + 1}</span>
                  <h3 className="mt-4 font-display text-2xl leading-tight">{t}</h3>
                  <p className="mt-1 text-muted">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="font-display text-5xl text-brand">What the owner <span className="text-accent">gets</span></h2>
          <p className="mt-2 max-w-xl text-muted">One screen at the counter. Works on the billing PC, a tablet or the owner&apos;s phone.</p>
          <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {features.map(([t, d]) => (
              <div key={t} className="border-t-2 border-dashed border-line pt-4">
                <dt className="flex items-center gap-2 font-semibold"><Icon name="check" className="h-4 w-4 text-accent" />{t}</dt>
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
