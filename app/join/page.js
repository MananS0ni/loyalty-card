"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { post, usePoll } from "@/lib/client";
import { Cup, btn, input } from "@/components/ui";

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

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 py-8">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-brand text-cream"><Cup className="h-6 w-6" /></span>
      <h1 className="mt-4 font-display text-3xl font-semibold">Brew Bros Café</h1>
      <p className="mt-1 text-muted">Navrangpura, Ahmedabad</p>
      <p className="mt-5 rounded-2xl bg-brand-soft p-4 text-brand-dark">
        Collect 1 stamp per visit. {info && <b>{info.rule.stamps} stamps = {info.rule.reward.toLowerCase()}.</b>} No app, no paper card to lose.
      </p>

      {saved && (
        <a href={`/card/${saved}`} className="mt-4 block rounded-2xl border border-brand/30 bg-white p-4 text-brand hover:bg-brand-soft">
          Welcome back. Open my stamp card →
        </a>
      )}

      <form onSubmit={submit} className="mt-8 space-y-5">
        <label className="block">
          <span className="mb-1.5 block font-medium">Mobile number</span>
          <div className="flex gap-2">
            <span className="grid place-items-center rounded-xl border border-line bg-white px-3 text-lg text-muted">+91</span>
            <input name="phone" required inputMode="numeric" pattern="[0-9 ]{10,13}" maxLength={13} autoComplete="tel-national" className={input} placeholder="98250 12345" />
          </div>
          <span className="mt-1.5 block text-sm text-muted">Your card is linked to this number. Already have one? The same number opens it.</span>
        </label>
        <label className="block">
          <span className="mb-1.5 block font-medium">First name <span className="font-normal text-muted">(optional)</span></span>
          <input name="name" maxLength={40} autoComplete="given-name" className={input} placeholder="e.g. Riya" />
        </label>
        <fieldset>
          <legend className="mb-1.5 font-medium">Birthday <span className="font-normal text-muted">(optional, for a birthday treat)</span></legend>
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
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-red-700" role="alert">{error}</p>}
        <button disabled={busy} className={`${btn} w-full bg-brand py-4 text-lg text-cream hover:bg-brand-dark`}>
          {busy ? "Opening your card…" : "Get my stamp card"}
        </button>
      </form>
    </main>
  );
}
