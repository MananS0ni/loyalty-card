"use client";
import { useEffect, useState } from "react";

export async function post(url, body) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "Something went wrong"), { status: r.status });
  return data;
}

// Polls a JSON url. Returns [data, error, refresh]. 401 sends staff to login.
export function usePoll(url, ms = 10000) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    const run = async () => {
      try {
        const r = await fetch(url, { cache: "no-store" });
        if (r.status === 401) { location.href = "/login"; return; }
        const d = await r.json();
        if (alive) { setData(d); setError(r.ok ? null : d.error || "Something went wrong"); }
      } catch { if (alive) setError("Connection lost, retrying"); }
    };
    run();
    const id = setInterval(run, ms);
    return () => { alive = false; clearInterval(id); };
  }, [url, ms, tick]);
  return [data, error, () => setTick((t) => t + 1)];
}

export const waLink = (text, phone = "") => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
export const intl = (p) => (p && p.length === 10 ? "91" + p : p); // assume India for 10-digit numbers

export function ago(t, now = Date.now()) {
  if (!t) return "never";
  const d = Math.floor((now - t) / 864e5);
  return d <= 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
}
