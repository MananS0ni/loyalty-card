"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { post, usePoll } from "@/lib/client";
import { Cup, Icon, InkStamp, btn, input } from "@/components/ui";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// What the counter QR opens.
export default function Join() {
  const router = useRouter();
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [info] = usePoll("/api/shop?info", 60000);

  useEffect(() => { try { setSaved(localStorage.getItem("lc_phone")); } catch {} }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    const f = new FormData(e.currentTarget);
    const m = f.get("month"), d = f.get("day");
    try {
      const { phone } = await post("/api/shop", { action: "join", phone: f.get("phone"), name: f.get("name"), bday: m && d ? `${m}-${d.padStart(2, "0")}` : "" });
      try { localStorage.setItem("lc_phone", phone); } catch {}
      router.push(`/card/${phone}`);
    } catch (err) { setError(err.message); setBusy(false); }
  }

  const need = info?.rule.stamps ?? 6;

  return (
    <main className="grain flex-1 overflow-x-clip bg-kraft px-4 pt-8 pb-12 sm:pt-14">
      <div className="mx-auto w-full max-w-md">
        <header className="relative px-2 text-brand">
          <InkStamp className="absolute -top-2 right-0 h-24 w-24 text-brand/80" />
          <p className="text-xs font-semibold uppercase">Navrangpura, Ahmedabad</p>
          <h1 className="rise mt-2 max-w-[14rem] font-display text-5xl leading-[0.9]">Brew Bros Café</h1>
          <p className="rise mt-5 max-w-xs font-display text-2xl leading-tight" style={{ "--d": "120ms" }}>
            Every coffee gets a stamp. <span className="text-accent">Every {need}{need === 3 ? "rd" : "th"} is on us.</span>
          </p>
        </header>

        <div className="grain mt-7 rotate-[0.6deg] rounded-2xl border-2 border-ink bg-paper px-5 pt-5 pb-8 shadow-[6px_6px_0_var(--color-ink)] sm:px-6">
          <div className="flex items-center gap-4 rounded-xl border-2 border-dashed border-line px-4 py-3 max-[420px]:flex-col max-[420px]:items-start max-[420px]:gap-2">
            <ol className="flex -space-x-2.5" aria-hidden="true">
              {Array.from({ length: Math.min(need, 6) }, (_, i) => (
                <li key={i} className="h-9 w-9 rounded-full bg-paper" style={{ "--r": `${[-9, 6, -3, 11, -6][i % 5]}deg` }}>
                  {i === Math.min(need, 6) - 1
                    ? <span className="grid h-full w-full place-items-center rounded-full border-2 border-dashed border-accent bg-accent-soft text-accent"><Icon name="gift" className="h-4 w-4" /></span>
                    : <InkStamp className="h-full w-full text-brand" />}
                </li>
              ))}
            </ol>
            <p className="text-sm leading-snug">
              {info ? <><b className="num">{info.rule.stamps} stamps</b> = {info.rule.reward.toLowerCase()}</> : "Collect 1 stamp per visit"}
              <span className="block text-muted">No app, no paper card to lose.</span>
            </p>
          </div>

          {saved && (
            <a href={`/card/${saved}`} className="mt-3 flex items-center justify-between rounded-xl border-2 border-brand bg-brand-soft px-4 py-3.5 font-semibold text-brand-dark transition hover:bg-kraft-soft">
              Welcome back. Open my stamp card <Icon name="arrow" className="h-4 w-4" />
            </a>
          )}

          <form onSubmit={submit} className="mt-7 space-y-5">
            <label className="block">
              <span className="mb-1.5 block font-medium">Mobile number</span>
              <div className="flex gap-2">
                <span className="grid place-items-center rounded-xl border-2 border-line bg-brand-soft px-3.5 text-lg font-semibold text-brand-dark">+91</span>
                <input name="phone" required inputMode="numeric" pattern="[0-9 ]{10,13}" maxLength={13} autoComplete="tel-national" className={`${input} num`} placeholder="98250 12345" />
              </div>
              <span className="mt-1.5 block text-sm text-muted">Your card is linked to this number. Already have one? The same number opens it.</span>
            </label>
            <label className="block">
              <span className="mb-1.5 block font-medium">First name <span className="font-normal text-muted">(optional)</span></span>
              <input name="name" maxLength={40} autoComplete="given-name" className={input} placeholder="e.g. Riya" />
            </label>
            <fieldset>
              <legend className="mb-1.5 flex items-center gap-1.5 font-medium"><Icon name="cake" className="h-4 w-4 text-accent" /> Birthday <span className="font-normal text-muted">(optional, for a treat)</span></legend>
              <div className="grid grid-cols-2 gap-2">
                <select name="day" aria-label="Day" className={input} defaultValue="">
                  <option value="">Day</option>
                  {Array.from({ length: 31 }, (_, i) => <option key={i} value={String(i + 1)}>{i + 1}</option>)}
                </select>
                <select name="month" aria-label="Month" className={input} defaultValue="">
                  <option value="">Month</option>
                  {MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>)}
                </select>
              </div>
            </fieldset>
            {error && <p className="rounded-xl border-2 border-accent bg-accent-soft px-4 py-3 text-accent-dark" role="alert">{error}</p>}
            <button disabled={busy} className={`${btn} flex w-full items-center justify-center gap-2 bg-brand py-4 text-lg text-cream hover:bg-brand-dark`}>
              {busy ? "Opening your card…" : <>Get my stamp card <Icon name="arrow" className="h-5 w-5" /></>}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
