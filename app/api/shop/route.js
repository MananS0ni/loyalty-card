import { cookies } from "next/headers";
import { SHOP, apply, ownerView, publicCard, seed } from "@/lib/loyalty";
import { load, save } from "@/lib/store";

const OWNER_ACTIONS = ["stamp", "redeem", "rule", "reset"];
const isOwner = async () => (await cookies()).get("lc_owner")?.value === "1";

// ?info → shop + reward rule (public). ?phone=… → that customer's public card. No query → owner dashboard data.
// shortcut: anyone who knows a phone number can see its stamp count (first name only); add a random card id for a real shop.
export async function GET(req) {
  const q = new URL(req.url).searchParams, phone = q.get("phone");
  const s = await load();
  if (q.has("info")) return Response.json({ shop: SHOP, rule: s.rule });
  if (phone != null) {
    const card = publicCard(s, phone);
    return card ? Response.json(card) : Response.json({ error: "No card found for this number" }, { status: 404 });
  }
  if (!(await isOwner())) return Response.json({ error: "Login required" }, { status: 401 });
  return Response.json(ownerView(s));
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const { action } = body;
  if (OWNER_ACTIONS.includes(action) && !(await isOwner())) return Response.json({ error: "Login required" }, { status: 401 });
  if (action === "reset") { await save(seed()); return Response.json({ ok: true }); }
  if (!OWNER_ACTIONS.includes(action) && action !== "join") return Response.json({ error: "Unknown action" }, { status: 400 });
  const s = await load();
  const error = apply(s, action, body);
  if (error) return Response.json({ error }, { status: 400 });
  await save(s);
  // join is public: return only the cleaned phone, not the stored record
  return Response.json(action === "join" ? { ok: true, phone: body.phone } : { ok: true, customer: body.customer, reward: !!body.reward, rule: s.rule });
}
