"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { post, usePoll } from "@/lib/client";
import { Cup, Icon, btn, input } from "@/components/ui";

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
    <main className="flex-1 bg-brand sm:bg-[radial-gradient(120%_70%_at_50%_0%,#ecd6b0_0%,var(--color-cream)_60%)] sm:py-10">
      <div className="mx-auto w-full max-w-md overflow-hidden sm:rounded-[2rem] sm:shadow-[0_40px_80px_-40px_rgb(70_40_15/0.6)]">
        <header className="relative overflow-hidden bg-brand px-6 pt-8 pb-16 text-cream">
          <Cup className="pointer-events-none absolute -top-6 -right-8 h-48 w-48 text-cream/[0.06]" />
          <span className="stamp-ink grid h-12 w-12 place-items-center rounded-full bg-cream text-brand shadow-[inset_0_0_0_2px_var(--color-cream),inset_0_0_0_4px_var(--color-brand)]" style={{ "--r": "-8deg" }}><Cup className="h-6 w-6" /></span>
          <h1 className="rise mt-5 font-display text-4xl leading-[1.05] font-semibold">Brew Bros Café</h1>
          <p className="mt-1 text-cream/65">Navrangpura, Ahmedabad</p>
          <p className="rise mt-6 max-w-xs font-display text-2xl leading-snug" style={{ "--d": "120ms" }}>
            Every coffee gets a stamp. <i className="text-crema">Every {need}{need === 3 ? "rd" : "th"} is on us.</i>
          </p>
        </header>

        <div className="grain relative -mt-8 rounded-t-[2rem] bg-paper px-6 pt-6 pb-10">
          <div className="flex items-center gap-4 rounded-2xl border border-line bg-white px-4 py-3">
            <ol className="flex -space-x-2" aria-hidden="true">
              {Array.from({ length: Math.min(need, 6) }, (_, i) => (
                <li key={i} className={`grid h-8 w-8 place-items-center rounded-full border-2 ${i === Math.min(need, 6) - 1 ? "border-dashed border-accent bg-accent-soft text-accent" : "border-paper bg-brand text-cream"}`}>
                  {i === Math.min(need, 6) - 1 ? <Icon name="gift" className="h-3.5 w-3.5" /> : <Cup className="h-3.5 w-3.5" />}
                </li>
              ))}
            </ol>
            <p className="text-sm leading-snug">
              {info ? <><b className="num">{info.rule.stamps} stamps</b> = {info.rule.reward.toLowerCase()}</> : "Collect 1 stamp per visit"}
              <span className="block text-muted">No app, no paper card to lose.</span>
            </p>
          </div>

          {saved && (
            <a href={`/card/${saved}`} className="mt-3 flex items-center justify-between rounded-2xl bg-brand-soft px-4 py-3.5 font-medium text-brand-dark transition hover:bg-kraft/60">
              Welcome back. Open my stamp card <Icon name="arrow" className="h-4 w-4" />
            </a>
          )}

          <form onSubmit={submit} className="mt-7 space-y-5">
            <label className="block">
              <span className="mb-1.5 block font-medium">Mobile number</span>
              <div className="flex gap-2">
                <span className="grid place-items-center rounded-2xl border border-line bg-brand-soft/60 px-3.5 text-lg text-brand-dark">+91</span>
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
            {error && <p className="rounded-2xl bg-accent-soft px-4 py-3 text-accent-dark" role="alert">{error}</p>}
            <button disabled={busy} className={`${btn} flex w-full items-center justify-center gap-2 bg-brand py-4 text-lg text-cream shadow-[0_14px_28px_-16px_var(--color-brand)] hover:bg-brand-dark`}>
              {busy ? "Opening your card…" : <>Get my stamp card <Icon name="arrow" className="h-5 w-5" /></>}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
