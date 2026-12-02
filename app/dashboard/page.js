"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { ago, intl, post, usePoll, waLink } from "@/lib/client";
import { Logo, btn, card, input } from "@/components/ui";

const visits = (n) => `${n} visit${n === 1 ? "" : "s"}`;
const first = (n) => (n || "").split(" ")[0] || "there";
const pretty = (p) => (p.length === 10 ? `${p.slice(0, 5)} ${p.slice(5)}` : p);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const bdayText = (b) => `${Number(b.slice(3))} ${MON[Number(b.slice(0, 2)) - 1]}`;

function Wa({ phone, text, children = "WhatsApp" }) {
  return (
    <a href={waLink(text, intl(phone))} target="_blank" rel="noopener noreferrer"
      className="shrink-0 rounded-lg bg-wa px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#187540]">
      {children}
    </a>
  );
}

function Progress({ c, need }) {
  const s = Math.min(c.stamps, need);
  return (
    <span className="flex items-center gap-2" title={`${s} of ${need} stamps`}>
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-brand-soft"><span className="block h-full bg-brand" style={{ width: `${(s / need) * 100}%` }} /></span>
      <span className="num text-sm text-muted">{s}/{need}</span>
    </span>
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
    QRCode.toDataURL(location.origin + "/join", { margin: 1, width: 320, color: { dark: "#2b1d14", light: "#ffffff" } }).then(setQr);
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

  if (!d) return <main className="grid flex-1 place-items-center text-muted">Loading your café…</main>;
  const need = d.rule.stamps, reward = d.rule.reward;
  const cardUrl = (p) => `${origin}/card/${p}`;
  const q = search.replace(/\s/g, "").toLowerCase();
  const list = q ? d.customers.filter((c) => c.phone.includes(q) || c.name.toLowerCase().replace(/\s/g, "").includes(q)) : d.customers;
  const lc = last?.customer && d.customers.find((c) => c.phone === last.customer.phone);

  return (
    <div className="flex-1">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Logo />
          <span className="text-muted">{d.shop.name} · {d.shop.area}</span>
          <nav className="ml-auto flex flex-wrap gap-4 text-sm">
            <a href="/join" target="_blank" className="text-brand hover:underline">Customer page</a>
            <button onClick={() => confirm("Reset the demo to sample data?") && act("reset").then(() => setLast(null))} className="text-muted hover:text-ink">Reset demo</button>
            <button onClick={async () => { await fetch("/api/login", { method: "DELETE" }); location.href = "/"; }} className="text-muted hover:text-ink">Log out</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 py-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-5">
          <section className={`${card} p-6`}>
            <h2 className="font-display text-xl font-semibold">Add a stamp</h2>
            <p className="text-sm text-muted">Ask for the customer&apos;s mobile number at billing. New numbers get a card automatically.</p>
            <form className="mt-4 space-y-3" onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget, f = new FormData(form);
              if (await stamp(f.get("phone"), f.get("name"))) form.reset();
            }}>
              <input name="phone" required inputMode="numeric" maxLength={13} list="phones" placeholder="Mobile number" className={input} aria-label="Customer mobile number" />
              <datalist id="phones">{d.customers.map((c) => <option key={c.phone} value={c.phone}>{c.name}</option>)}</datalist>
              <input name="name" maxLength={40} placeholder="Name (only for new customers)" className={input} aria-label="Customer name" />
              <button disabled={busy} className={`${btn} w-full bg-brand py-4 text-lg text-cream hover:bg-brand-dark`}>Add stamp</button>
            </form>
            {msg && <p className="mt-3 text-sm text-red-700" role="alert">{msg}</p>}
            {connErr && <p className="mt-3 text-sm text-muted" role="status">{connErr}</p>}

            {lc && (
              <div key={last.customer.visits + lc.phone} className={`fade-in mt-4 rounded-xl p-4 ${last.reward ? "border-2 border-accent bg-cream" : "bg-brand-soft"}`}>
                <p className="font-semibold">{last.reward ? `${first(lc.name)} earned a ${reward.toLowerCase()}!` : `Stamp added for ${lc.name || pretty(lc.phone)}`}</p>
                <p className="text-sm text-muted">{lc.stamps}/{need} stamps · visit {lc.visits}{lc.earned > lc.redeemed ? ` · ${lc.earned - lc.redeemed} reward ready` : ""}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Wa phone={lc.phone} text={last.reward
                    ? `Hi ${first(lc.name)}, you've earned a ${reward.toLowerCase()} at ${d.shop.name}! Claim it on your next visit. Your card: ${cardUrl(lc.phone)}`
                    : `Hi ${first(lc.name)}, thanks for visiting ${d.shop.name}! You now have ${lc.stamps}/${need} stamps. Your card: ${cardUrl(lc.phone)}`}>
                    Send card on WhatsApp
                  </Wa>
                  {lc.earned > lc.redeemed && (
                    <button disabled={busy} onClick={() => act("redeem", { phone: lc.phone })} className="rounded-lg border border-accent px-3 py-1.5 text-sm font-medium text-accent hover:bg-white">Give reward now</button>
                  )}
                </div>
              </div>
            )}
          </section>

          <section className={`${card} p-6`}>
            <h2 className="font-display text-xl font-semibold">Reward rules</h2>
            <form key={JSON.stringify(d.rule) + d.bdayOffer} className="mt-4 space-y-3" onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              try { await post("/api/shop", { action: "rule", stamps: Number(f.get("stamps")), reward: f.get("reward"), bdayOffer: f.get("bdayOffer") }); setRuleMsg("Saved. Customer cards show the new rule."); refresh(); }
              catch (err) { setRuleMsg(err.message); }
            }}>
              <div className="grid grid-cols-[6rem_1fr] gap-3">
                <label className="block text-sm text-muted">Stamps
                  <input name="stamps" type="number" min={3} max={12} required defaultValue={need} className={`${input} mt-1`} />
                </label>
                <label className="block text-sm text-muted">Reward
                  <input name="reward" required minLength={2} maxLength={40} defaultValue={reward} className={`${input} mt-1`} />
                </label>
              </div>
              <label className="block text-sm text-muted">Birthday offer
                <input name="bdayOffer" maxLength={80} defaultValue={d.bdayOffer} className={`${input} mt-1`} />
              </label>
              <button className={`${btn} w-full border border-brand text-brand hover:bg-brand-soft`}>Save rules</button>
              {ruleMsg && <p className="text-sm text-muted" role="status">{ruleMsg}</p>}
            </form>
          </section>

          <section className={`${card} flex flex-col items-center gap-5 p-5 sm:flex-row`}>
            {qr && <img src={qr} alt="QR code that opens the customer sign-up page" className="h-32 w-32" />}
            <div>
              <h2 className="font-semibold">Counter QR</h2>
              <p className="mt-1 text-sm text-muted">Print it for the counter or table tents. Customers scan, enter their number and get their card.</p>
              {qr && <a href={qr} download="brew-bros-loyalty-qr.png" className="mt-2 inline-block text-sm font-medium text-brand hover:underline">Download QR</a>}
            </div>
          </section>
        </div>

        <div className="min-w-0 space-y-5">
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[["Customers", d.stats.customers, `${d.stats.active} came this month`],
              ["Repeat customers", d.stats.repeat, `${Math.round((d.stats.repeat / d.stats.customers) * 100)}% came back`],
              ["Rewards given", d.stats.given, `${d.stats.ready} waiting to claim`],
              ["Not seen 30+ days", d.missed.length, "ready to message"]].map(([k, v, sub]) => (
              <div key={k} className={`${card} p-4`}>
                <p className="text-sm text-muted">{k}</p>
                <p className="num font-display text-3xl font-semibold">{v}</p>
                <p className="text-xs text-muted">{sub}</p>
              </div>
            ))}
          </section>

          <section className={card}>
            <div role="tablist" className="flex overflow-x-auto border-b border-line px-1 pt-2 sm:gap-1 sm:px-3">
              {[["customers", "Customers", d.customers.length], ["missed", "We miss you", d.missed.length], ["bdays", "Birthdays", d.birthdays.length]].map(([id, label, n]) => (
                <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                  className={`whitespace-nowrap border-b-2 px-2.5 py-2.5 sm:px-3 text-sm font-medium transition-colors ${tab === id ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"}`}>
                  {label} <span className="num ml-1 hidden rounded-full bg-brand-soft px-2 py-0.5 text-xs min-[400px]:inline">{n}</span>
                </button>
              ))}
            </div>

            {tab === "customers" && (
              <>
                <div className="p-3"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or number" className={`${input} py-2 text-base`} aria-label="Search customers" /></div>
                <ul className="divide-y divide-line/70">
                  {list.map((c) => (
                    <li key={c.phone} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                      <span className="min-w-0 flex-1 basis-40">
                        <span className="block truncate font-medium">{c.name || "No name"}</span>
                        <span className="num block text-sm text-muted">{pretty(c.phone)} · {visits(c.visits)} · {ago(c.last, d.now)}</span>
                      </span>
                      <Progress c={c} need={need} />
                      {c.earned > c.redeemed
                        ? <button disabled={busy} onClick={() => act("redeem", { phone: c.phone })} className="rounded-lg border border-accent px-3 py-1.5 text-sm font-medium text-accent hover:bg-cream">Give reward</button>
                        : <button disabled={busy} onClick={() => stamp(c.phone)} className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:bg-cream">+ Stamp</button>}
                    </li>
                  ))}
                  {!list.length && <li className="px-5 py-8 text-center text-muted">No customer matches “{search}”.</li>}
                </ul>
              </>
            )}

            {tab === "missed" && (
              <>
                <p className="px-5 pt-4 text-sm text-muted">Regulars who haven&apos;t visited in over 30 days. Tap WhatsApp to send the ready message from your phone.</p>
                <ul className="divide-y divide-line/70">
                  {d.missed.map((c) => {
                    const text = `Hi ${first(c.name)}, it's been a while! We miss you at ${d.shop.name}. You have ${Math.min(c.stamps, need)}/${need} stamps, just ${need - Math.min(c.stamps, need)} more for a ${reward.toLowerCase()}. See you soon?`;
                    return (
                      <li key={c.phone} className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium">{c.name}</span>
                            <span className="block text-sm text-muted">Last visit {ago(c.last, d.now)} · {visits(c.visits)}</span>
                          </span>
                          <Wa phone={c.phone} text={text} />
                        </div>
                        <p className="mt-2 rounded-xl bg-[#e7f7df] px-3 py-2 text-sm text-ink/80">{text}</p>
                      </li>
                    );
                  })}
                  {!d.missed.length && <li className="px-5 py-8 text-center text-muted">Everyone has visited in the last 30 days.</li>}
                </ul>
              </>
            )}

            {tab === "bdays" && (
              <>
                <p className="px-5 pt-4 text-sm text-muted">Birthdays in the next 7 days. Offer: {d.bdayOffer}.</p>
                <ul className="divide-y divide-line/70">
                  {d.birthdays.map((c) => {
                    const text = `Hi ${first(c.name)}, ${c.inDays === 0 ? "happy birthday!" : "your birthday is coming up!"} ${d.shop.name} would love to treat you to ${d.bdayOffer}. Just show this message at the counter.`;
                    return (
                      <li key={c.phone} className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium">{c.name}</span>
                            <span className="block text-sm text-muted">{bdayText(c.bday)} · {c.inDays === 0 ? <b className="text-accent">today</b> : c.inDays === 1 ? "tomorrow" : `in ${c.inDays} days`}</span>
                          </span>
                          <Wa phone={c.phone} text={text} />
                        </div>
                        <p className="mt-2 rounded-xl bg-[#e7f7df] px-3 py-2 text-sm text-ink/80">{text}</p>
                      </li>
                    );
                  })}
                  {!d.birthdays.length && <li className="px-5 py-8 text-center text-muted">No birthdays this week.</li>}
                </ul>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
