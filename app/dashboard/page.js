"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { ago, intl, post, usePoll, waLink } from "@/lib/client";
import { Cup, Icon, Logo, Meter, SlamStamp, Stamps, btn, card, input } from "@/components/ui";

const visits = (n) => `${n} visit${n === 1 ? "" : "s"}`;
const first = (n) => (n || "").split(" ")[0] || "there";
const pretty = (p) => (p.length === 10 ? `${p.slice(0, 5)} ${p.slice(5)}` : p);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const bdayText = (b) => `${Number(b.slice(3))} ${MON[Number(b.slice(0, 2)) - 1]}`;
const daysAway = (t, now) => Math.floor((now - t) / 864e5);

const TONES = ["bg-brand-soft text-brand-dark", "bg-accent-soft text-accent-dark", "bg-kraft text-brand-dark", "bg-brand text-cream", "bg-kraft-soft text-brand"];
function Avatar({ name, phone, className = "h-10 w-10" }) {
  const n = name || phone, tone = TONES[[...n].reduce((a, ch) => a + ch.charCodeAt(0), 0) % TONES.length];
  const ini = name ? name.split(" ").map((w) => w[0]).slice(0, 2).join("") : "#";
  return <span className={`grid shrink-0 place-items-center rounded-full font-display text-sm font-semibold ${tone} ${className}`} aria-hidden="true">{ini}</span>;
}

function Wa({ phone, text, children = "WhatsApp", className = "" }) {
  return (
    <a href={waLink(text, intl(phone))} target="_blank" rel="noopener noreferrer"
      className={`press inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border-2 border-ink bg-wa px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#187540] ${className}`}>
      <Icon name="chat" className="h-4 w-4" /> {children}
    </a>
  );
}

// WhatsApp-style preview of the ready message
function Bubble({ text }) {
  return (
    <p className="relative mt-3 rounded-2xl rounded-tl-md bg-bubble px-3.5 py-2.5 text-sm leading-relaxed text-ink/85 before:absolute before:top-0 before:-left-1.5 before:border-8 before:border-transparent before:border-t-bubble before:content-['']">
      {text}
    </p>
  );
}

function Dots({ have, need }) {
  const s = Math.min(have, need);
  return (
    <span className="flex items-center gap-2" title={`${s} of ${need} stamps`}>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: need }, (_, i) => (
          <span key={i} className={`h-2 w-2 rounded-full ${i < s ? "bg-brand" : i === need - 1 ? "ring-1 ring-accent ring-inset" : "bg-brand/12"}`} />
        ))}
      </span>
      <span className="num text-xs text-muted">{s}/{need}</span>
    </span>
  );
}

function Empty({ icon, title, children }) {
  return (
    <div className="px-6 py-14 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-dashed border-brand/25 text-brand/50"><Icon name={icon} className="h-6 w-6" /></span>
      <p className="mt-4 font-display text-lg font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-xs text-sm text-muted">{children}</p>
    </div>
  );
}

// Reward rules with a live preview of the customer card. Keyed by the saved rule, so it resets after a save.
function RulesForm({ rule, bdayOffer, onSaved, msg, setMsg }) {
  const [n, setN] = useState(rule.stamps);
  const [reward, setReward] = useState(rule.reward);
  const [offer, setOffer] = useState(bdayOffer);
  const set = (v) => setN(Math.max(3, Math.min(12, v)));
  return (
    <div className="grid gap-6 p-5 sm:p-6 xl:grid-cols-[1fr_17rem]">
      <form className="space-y-5" onSubmit={async (e) => {
        e.preventDefault();
        try { await post("/api/shop", { action: "rule", stamps: Number(n), reward, bdayOffer: offer }); setMsg("Saved. Customer cards show the new rule."); onSaved(); }
        catch (err) { setMsg(err.message); }
      }}>
        <div>
          <p className="font-medium">Stamps for a reward</p>
          <p className="text-sm text-muted">Between 3 and 12. Fewer stamps means rewards come sooner.</p>
          <div className="mt-2 inline-flex items-center rounded-xl border-2 border-ink bg-white p-1">
            <button type="button" onClick={() => set(n - 1)} aria-label="Fewer stamps" className="grid h-11 w-11 place-items-center rounded-xl text-brand transition hover:bg-brand-soft"><Icon name="minus" /></button>
            <input name="stamps" type="number" min={3} max={12} required value={n} onChange={(e) => setN(e.target.value)} aria-label="Stamps needed"
              className="num w-14 bg-transparent text-center font-display text-2xl font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
            <button type="button" onClick={() => set(Number(n) + 1)} aria-label="More stamps" className="grid h-11 w-11 place-items-center rounded-xl text-brand transition hover:bg-brand-soft"><Icon name="plus" /></button>
          </div>
        </div>
        <label className="block font-medium">Reward
          <input name="reward" required minLength={2} maxLength={40} value={reward} onChange={(e) => setReward(e.target.value)} className={`${input} mt-1.5 text-base`} />
        </label>
        <label className="block font-medium"><span className="flex items-center gap-1.5"><Icon name="cake" className="h-4 w-4 text-accent" /> Birthday offer</span>
          <input name="bdayOffer" maxLength={80} value={offer} onChange={(e) => setOffer(e.target.value)} className={`${input} mt-1.5 text-base`} />
          <span className="mt-1 block text-sm font-normal text-muted">Used in this week&apos;s birthday messages.</span>
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button className={`${btn} bg-brand text-cream hover:bg-brand-dark`}>Save rules</button>
          {msg && <p className="fade-in flex items-center gap-1.5 text-sm text-muted" role="status"><Icon name="check" className="h-4 w-4 text-accent" />{msg}</p>}
        </div>
      </form>

      <div aria-hidden="true">
        <p className="mb-2 text-xs text-muted">Customer card preview</p>
        <div className="grain rotate-[-1.5deg] overflow-hidden rounded-xl border-2 border-ink bg-paper shadow-[4px_4px_0_var(--color-ink)]">
          <div className="mx-4 border-b-[3px] border-double border-brand/40 pt-3 pb-2 text-brand"><p className="font-display text-2xl leading-none">Riya&rsquo;s <span className="text-accent">card</span></p></div>
          <div className="p-4">
            <Stamps have={Math.max(1, Math.floor(Number(n) / 2) || 1)} need={Math.max(3, Math.min(12, Number(n) || 3))} size="h-9 w-9" className="gap-2" />
            <p className="mt-3 text-xs text-muted">Every {Math.max(3, Math.min(12, Number(n) || 3))} stamps = <b className="text-accent">{(reward || "your reward").toLowerCase()}</b></p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [d, connErr, refresh] = usePoll("/api/shop", 15000);
  const [tab, setTab] = useState("customers");
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState("");
  const [ruleMsg, setRuleMsg] = useState("");
  const [last, setLast] = useState(null); // result of the last stamp
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState("");
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(location.origin);
    QRCode.toDataURL(location.origin + "/join", { margin: 1, width: 320, color: { dark: "#24170f", light: "#fffaf1" } }).then(setQr);
  }, []);

  async function act(action, extra = {}) {
    setBusy(true); setMsg("");
    try { const r = await post("/api/shop", { action, ...extra }); refresh(); return r; }
    catch (e) { setMsg(e.message); if (e.status === 401) location.href = "/login"; }
    finally { setBusy(false); }
  }

  async function stamp(phone, name) {
    const r = await act("stamp", { phone, name });
    if (r) setLast(r);
    return r;
  }

  if (!d) return (
    <main className="grid flex-1 place-items-center">
      <span className="flex items-center gap-3 text-muted"><span className="grid h-10 w-10 animate-pulse place-items-center rounded-full bg-brand-soft text-brand motion-reduce:animate-none"><Cup /></span>Opening your café…</span>
    </main>
  );
  const need = d.rule.stamps, reward = d.rule.reward;
  const cardUrl = (p) => `${origin}/card/${p}`;
  const q = search.replace(/\s/g, "").toLowerCase();
  const list = q ? d.customers.filter((c) => c.phone.includes(q) || c.name.toLowerCase().replace(/\s/g, "").includes(q)) : d.customers;
  const lc = last?.customer && d.customers.find((c) => c.phone === last.customer.phone);
  const hour = new Date(d.now).getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const repeatPct = Math.round((d.stats.repeat / d.stats.customers) * 100);

  const tabs = [["customers", "Customers", d.customers.length], ["missed", "We miss you", d.missed.length], ["bdays", "Birthdays", d.birthdays.length], ["rules", "Rewards", null]];

  return (
    <div className="flex-1">
      <header className="sticky top-0 z-20 border-b-2 border-ink bg-cream">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <Logo sub={`${d.shop.name} · ${d.shop.area}`} />
          <nav className="ml-auto flex items-center gap-1 text-sm">
            <span className="num mr-2 hidden rounded-full border-2 border-line bg-paper px-3 py-1.5 font-semibold text-brand md:inline">{new Date(d.now).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</span>
            <a href="/join" target="_blank" className="flex items-center gap-1.5 rounded-full px-3 py-2 font-medium text-brand hover:bg-brand-soft" title="Customer page"><Icon name="external" className="h-4 w-4" /><span className="hidden sm:inline">Customer page</span></a>
            <button onClick={() => confirm("Reset the demo to sample data?") && act("reset").then(() => setLast(null))} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-muted hover:bg-brand-soft hover:text-ink" title="Reset demo"><Icon name="reset" className="h-4 w-4" /><span className="hidden sm:inline">Reset demo</span></button>
            <button onClick={async () => { await fetch("/api/login", { method: "DELETE" }); location.href = "/"; }} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-muted hover:bg-brand-soft hover:text-ink" title="Log out"><Icon name="logout" className="h-4 w-4" /><span className="hidden sm:inline">Log out</span></button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8">
        <div className="rise flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h1 className="font-display text-4xl text-brand sm:text-5xl">{greet}, <span className="text-accent">Brew Bros</span></h1>
          <p className="text-muted"><b className="num text-ink">{d.stats.active}</b> regulars this month · <b className="num text-accent">{d.stats.ready}</b> rewards waiting</p>
        </div>

        <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[["users", "Customers", d.stats.customers, `${d.stats.active} came this month`],
            ["repeat", "Repeat customers", d.stats.repeat, `${repeatPct}% came back`, repeatPct],
            ["gift", "Rewards given", d.stats.given, `${d.stats.ready} waiting to claim`],
            ["clock", "Not seen 30+ days", d.missed.length, "ready to message"]].map(([icon, k, v, sub, pct], i) => (
            <div key={k} className={`${card} rise p-4 sm:p-5`} style={{ "--d": `${i * 60}ms` }}>
              <p className="flex items-center gap-2 text-sm text-muted"><span className="grid h-7 w-7 place-items-center rounded-full bg-brand-soft text-brand"><Icon name={icon} className="h-4 w-4" /></span>{k}</p>
              <p className="num mt-3 font-display text-4xl font-semibold">{v}</p>
              {pct != null ? <span className="mt-2 block"><Meter have={pct} need={100} className="h-1.5" /><span className="mt-1.5 block text-xs text-muted">{sub}</span></span> : <p className="mt-1 text-xs text-muted">{sub}</p>}
            </div>
          ))}
        </section>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[24rem_1fr]">
          <div className="space-y-5 lg:sticky lg:top-24">
            <section className={`${card} grain p-5 sm:p-6`}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-3xl text-brand">Add a stamp</h2>
                <span className="stamp-lite rounded-md border-2 border-accent px-2 py-0.5 text-xs font-bold text-accent uppercase" style={{ "--r": "5deg" }}>At billing</span>
              </div>
              <p className="mt-1 text-sm text-muted">Ask for the mobile number. New numbers get a card automatically.</p>
              <form className="mt-4 space-y-3" onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget, f = new FormData(form);
                if (await stamp(f.get("phone"), f.get("name"))) form.reset();
              }}>
                <div className="flex gap-2">
                  <span className="grid place-items-center rounded-xl border-2 border-line bg-brand-soft px-3 text-lg font-semibold text-brand-dark">+91</span>
                  <input name="phone" required inputMode="numeric" maxLength={13} list="phones" placeholder="Mobile number" className={`${input} num`} aria-label="Customer mobile number" />
                </div>
                <datalist id="phones">{d.customers.map((c) => <option key={c.phone} value={c.phone}>{c.name}</option>)}</datalist>
                <input name="name" maxLength={40} placeholder="Name (only for new customers)" className={`${input} text-base`} aria-label="Customer name" />
                <button disabled={busy} className={`${btn} flex w-full items-center justify-center gap-2 bg-brand py-4 text-lg text-cream hover:bg-brand-dark`}>
                  <Cup className="h-5 w-5" /> {busy ? "Stamping…" : "Add stamp"}
                </button>
              </form>
              {msg && <p className="mt-3 rounded-xl border-2 border-accent bg-accent-soft px-4 py-2.5 text-sm text-accent-dark" role="alert">{msg}</p>}
              {connErr && <p className="mt-3 text-sm text-muted" role="status">{connErr}</p>}

              {lc && (
                <div key={last.customer.visits + lc.phone} className={`pop relative mt-5 rounded-2xl border-2 border-ink p-4 ${last.reward ? "bg-accent text-cream" : "bg-white"}`}>
                  {last.reward && <SlamStamp className="absolute -top-4 right-3 bg-accent text-cream">Reward!</SlamStamp>}
                  <div className="flex items-center gap-3">
                    {last.reward ? <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream/15"><Icon name="gift" /></span> : <Avatar name={lc.name} phone={lc.phone} />}
                    <span className={`min-w-0 leading-tight ${last.reward ? "pr-20" : ""}`}>
                      <span className="block truncate font-semibold">{last.reward ? `${first(lc.name)} unlocked a reward` : `Stamp added for ${lc.name || pretty(lc.phone)}`}</span>
                      <span className={`num block text-sm ${last.reward ? "text-cream/80" : "text-muted"}`}>{last.reward ? reward : `Visit ${lc.visits}`}{lc.earned > lc.redeemed ? ` · ${lc.earned - lc.redeemed} reward ready` : ""}</span>
                    </span>
                  </div>
                  <div className={`mt-4 rounded-xl border-2 p-3 ${last.reward ? "border-ink bg-paper text-ink" : "border-dashed border-line bg-paper"}`}>
                    <Stamps have={last.reward ? need : lc.stamps} need={need} from={last.reward ? need - 1 : lc.stamps - 1} size="h-9 w-9" cols={Math.min(need, 6)} className="gap-1.5" />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Wa phone={lc.phone} className="flex-1" text={last.reward
                      ? `Hi ${first(lc.name)}, you've earned a ${reward.toLowerCase()} at ${d.shop.name}! Claim it on your next visit. Your card: ${cardUrl(lc.phone)}`
                      : `Hi ${first(lc.name)}, thanks for visiting ${d.shop.name}! You now have ${lc.stamps}/${need} stamps. Your card: ${cardUrl(lc.phone)}`}>
                      Send card
                    </Wa>
                    {lc.earned > lc.redeemed && (
                      <button disabled={busy} onClick={() => act("redeem", { phone: lc.phone })} className={`press flex-1 rounded-xl border-2 border-ink px-3.5 py-2 text-sm font-semibold ${last.reward ? "bg-cream text-accent-dark hover:bg-white" : "bg-accent-soft text-accent-dark hover:bg-white"}`}>Give reward now</button>
                    )}
                  </div>
                </div>
              )}
            </section>

            <section className={`${card} flex items-center gap-5 p-5`}>
              <div className="shrink-0 rotate-[-3deg] grain rounded-lg border-2 border-ink bg-kraft p-2.5 pb-2 shadow-[3px_3px_0_var(--color-ink)]">
                {qr ? <img src={qr} alt="QR code that opens the customer sign-up page" className="h-24 w-24 rounded-lg" /> : <span className="block h-24 w-24 rounded-lg bg-paper" />}
                <p className="mt-1 text-center font-display text-[0.65rem] font-semibold text-brand-dark">Scan for stamps</p>
              </div>
              <div>
                <h2 className="font-display text-xl text-brand">Counter QR</h2>
                <p className="mt-1 text-sm text-muted">Print it for the counter or table tents. Customers scan and get their card.</p>
                {qr && <a href={qr} download="brew-bros-loyalty-qr.png" className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"><Icon name="qr" className="h-4 w-4" />Download QR</a>}
              </div>
            </section>
          </div>

          <section className={`${card} min-w-0 overflow-hidden`}>
            <div role="tablist" className="flex gap-1 overflow-x-auto border-b-2 border-dashed border-line p-2">
              {tabs.map(([id, label, n]) => (
                <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                  className={`flex shrink-0 items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${tab === id ? "border-ink bg-brand text-cream" : "border-transparent text-muted hover:bg-brand-soft hover:text-ink"}`}>
                  {label}{n != null && <span className={`num rounded-full px-2 py-0.5 text-xs ${tab === id ? "bg-cream/20" : "bg-brand-soft"}`}>{n}</span>}
                </button>
              ))}
            </div>

            {tab === "customers" && (
              <div className="fade-in">
                <div className="p-3 sm:p-4">
                  <label className="relative block">
                    <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or number" className={`${input} py-2.5 pl-11 text-base`} aria-label="Search customers" />
                  </label>
                </div>
                <div className="hidden grid-cols-[minmax(0,1fr)_4.5rem_7rem_9.5rem_9rem] gap-4 border-y border-line bg-brand-soft/40 px-5 py-2 text-xs text-muted md:grid">
                  <span>Customer</span><span>Visits</span><span>Last visit</span><span>Card</span><span />
                </div>
                <ul className="divide-y divide-line/70">
                  {list.map((c) => (
                    <li key={c.phone} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 transition-colors sm:px-5 md:grid-cols-[minmax(0,1fr)_4.5rem_7rem_9.5rem_9rem] ${lc?.phone === c.phone ? "bg-brand-soft/50" : "hover:bg-cream/70"}`}>
                      <span className="flex min-w-0 items-center gap-3">
                        <Avatar name={c.name} phone={c.phone} />
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{c.name || "No name"}</span>
                          <span className="num block truncate text-sm text-muted">{c.earned > c.redeemed && <span className="mr-1.5 rounded border-[1.5px] border-accent px-1 text-[0.6rem] font-bold text-accent uppercase">Reward ready</span>}{pretty(c.phone)}<span className="md:hidden"> · {visits(c.visits)} · {ago(c.last, d.now)}</span></span>
                        </span>
                      </span>
                      <span className="num hidden text-sm md:block">{c.visits}</span>
                      <span className="hidden text-sm text-muted md:block">{ago(c.last, d.now)}</span>
                      <span className="col-start-1 row-start-2 pl-13 md:col-start-auto md:row-start-auto md:pl-0"><Dots have={c.stamps} need={need} /></span>
                      <span className="row-span-2 justify-self-end md:row-span-1">
                        {c.earned > c.redeemed
                          ? <button disabled={busy} onClick={() => act("redeem", { phone: c.phone })} className="press inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-ink bg-accent px-3 py-2 text-sm font-semibold text-cream hover:bg-accent-dark"><Icon name="gift" className="h-4 w-4" />Give reward</button>
                          : <button disabled={busy} onClick={() => stamp(c.phone)} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-line bg-white px-3 py-2 text-sm font-semibold transition hover:border-ink hover:bg-brand-soft"><Icon name="plus" className="h-4 w-4" />Stamp</button>}
                      </span>
                    </li>
                  ))}
                  {!list.length && <li><Empty icon="search" title="No match">No customer matches “{search}”. Add a stamp with their number to create a card.</Empty></li>}
                </ul>
              </div>
            )}

            {tab === "missed" && (
              <div className="fade-in p-4 sm:p-5">
                <p className="text-sm text-muted">Regulars who haven&apos;t visited in over 30 days. Tap WhatsApp to send the ready message from your phone.</p>
                {d.missed.length ? (
                  <ul className="mt-4 grid gap-3 xl:grid-cols-2">
                    {d.missed.map((c, i) => {
                      const s = Math.min(c.stamps, need);
                      const text = `Hi ${first(c.name)}, it's been a while! We miss you at ${d.shop.name}. You have ${s}/${need} stamps, just ${need - s} more for a ${reward.toLowerCase()}. See you soon?`;
                      return (
                        <li key={c.phone} className="rise flex flex-col rounded-2xl border-2 border-line bg-white p-4" style={{ "--d": `${i * 50}ms` }}>
                          <div className="flex items-center gap-3">
                            <Avatar name={c.name} phone={c.phone} />
                            <span className="min-w-0 flex-1 leading-tight">
                              <span className="block truncate font-medium">{c.name}</span>
                              <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">{visits(c.visits)} <Dots have={c.stamps} need={need} /></span>
                            </span>
                            <span className="text-right leading-none">
                              <span className="num block font-display text-3xl text-accent">{daysAway(c.last, d.now)}</span>
                              <span className="text-xs text-muted">days away</span>
                            </span>
                          </div>
                          <Bubble text={text} />
                          <Wa phone={c.phone} text={text} className="mt-3 self-start">Send on WhatsApp</Wa>
                        </li>
                      );
                    })}
                  </ul>
                ) : <Empty icon="users" title="Everyone is coming back">Everyone has visited in the last 30 days.</Empty>}
              </div>
            )}

            {tab === "bdays" && (
              <div className="fade-in p-4 sm:p-5">
                <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
                  Birthdays in the next 7 days. Offer: <b className="font-medium text-ink">{d.bdayOffer}</b>
                  <button onClick={() => setTab("rules")} className="font-medium text-brand hover:underline">Edit offer</button>
                </p>
                {d.birthdays.length ? (
                  <ul className="mt-4 grid gap-3 xl:grid-cols-2">
                    {d.birthdays.map((c, i) => {
                      const text = `Hi ${first(c.name)}, ${c.inDays === 0 ? "happy birthday!" : "your birthday is coming up!"} ${d.shop.name} would love to treat you to ${d.bdayOffer}. Just show this message at the counter.`;
                      const [day, mon] = bdayText(c.bday).split(" ");
                      return (
                        <li key={c.phone} className="rise flex flex-col rounded-2xl border-2 border-line bg-white p-4" style={{ "--d": `${i * 50}ms` }}>
                          <div className="flex items-center gap-3">
                            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl leading-none ${c.inDays === 0 ? "bg-accent text-cream" : "bg-brand-soft text-brand-dark"}`}>
                              <span className="text-center"><span className="num block font-display text-xl font-semibold">{day}</span><span className="text-[0.65rem]">{mon}</span></span>
                            </span>
                            <span className="min-w-0 flex-1 leading-tight">
                              <span className="block truncate font-medium">{c.name}</span>
                              <span className="block text-sm text-muted">{c.inDays === 0 ? <b className="text-accent">Birthday today</b> : c.inDays === 1 ? "Tomorrow" : `In ${c.inDays} days`} · {visits(c.visits)}</span>
                            </span>
                            <Icon name="cake" className="h-5 w-5 text-accent/70" />
                          </div>
                          <Bubble text={text} />
                          <Wa phone={c.phone} text={text} className="mt-3 self-start">Send wishes</Wa>
                        </li>
                      );
                    })}
                  </ul>
                ) : <Empty icon="cake" title="No birthdays this week">Customers who add a birthday when they join show up here a week ahead.</Empty>}
              </div>
            )}

            {tab === "rules" && (
              <div className="fade-in">
                <RulesForm key={JSON.stringify(d.rule) + d.bdayOffer} rule={d.rule} bdayOffer={d.bdayOffer} onSaved={refresh} msg={ruleMsg} setMsg={setRuleMsg} />
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
