"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { post } from "@/lib/client";
import { DemoButton, Logo, btn, card, input } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try { await post("/api/login", { email: f.get("email"), password: f.get("password") }); router.push("/dashboard"); }
    catch (err) { setError(err.message); }
  }

  return (
    <main className="flex-1 grain bg-kraft px-5 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-sm">
        <Logo />
        <div className={`${card} grain mt-8 p-6 sm:p-8`}>
          <h1 className="font-display text-3xl font-semibold">Owner login</h1>
          <p className="mt-1 text-muted">Brew Bros Café counter (demo)</p>
          <form onSubmit={submit} className="mt-6 space-y-3">
            <label className="block text-sm font-medium">Email
              <input name="email" type="email" required defaultValue="owner@brewbros.demo" className={`${input} mt-1.5 text-base`} />
            </label>
            <label className="block text-sm font-medium">Password
              <input name="password" type="password" required defaultValue="demo1234" className={`${input} mt-1.5 text-base`} />
            </label>
            {error && <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent-dark" role="alert">{error}</p>}
            <button className={`${btn} mt-2 w-full bg-ink text-cream hover:bg-brand-dark`}>Log in</button>
          </form>
          <div className="my-5 flex items-center gap-3 text-sm text-muted"><span className="h-0.5 flex-1 border-t-2 border-dashed border-line" />or<span className="h-0.5 flex-1 border-t-2 border-dashed border-line" /></div>
          <DemoButton className="w-full">One-click demo login</DemoButton>
        </div>
      </div>
    </main>
  );
}
