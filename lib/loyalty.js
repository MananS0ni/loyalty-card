// Pure loyalty logic. State = one document per shop.
export const SHOP = { id: "brewbros", name: "Brew Bros Café", city: "Ahmedabad", area: "Navrangpura" };
const DAY = 864e5;
const IST = 5.5 * 36e5;
export const today = (now = Date.now()) => new Date(now + IST).toISOString().slice(0, 10);
const mmdd = (t) => new Date(t + IST).toISOString().slice(5, 10);
// Accepts "98250 12345", "+91 98250 12345", "919825012345" → "9825012345"; longer foreign numbers kept as digits.
export const cleanPhone = (p) => String(p || "").replace(/\D/g, "").replace(/^91(\d{10})$/, "$1");
const validPhone = (p) => /^\d{10,13}$/.test(p);

// [name, total visits, days since last visit, birthday in N days (optional)]
const SAMPLE = [
  ["Riya Shah", 14, 1, 3], ["Aarav Patel", 9, 2], ["Krupa Desai", 23, 0], ["Dhruv Mehta", 4, 5, 0], ["Zainab Qureshi", 7, 3],
  ["Harsh Trivedi", 2, 9], ["Nidhi Joshi", 11, 1], ["Parth Bhatt", 5, 38], ["Sana Mansuri", 3, 45], ["Kunal Vora", 17, 4, 6],
  ["Ishita Pandya", 1, 12], ["Meet Thakkar", 8, 33], ["Tanvi Rao", 6, 2], ["Yash Parikh", 13, 61], ["Hetvi Modi", 2, 52],
  ["Rohan Nair", 10, 7], ["Pooja Chauhan", 4, 31], ["Aditya Kapoor", 1, 20], ["Mitali Soni", 19, 0, 2], ["Jay Raval", 3, 74],
  ["Fatema Lokhandwala", 7, 15], ["Neel Dave", 12, 3], ["Kavya Iyer", 5, 40, 5], ["Om Gohil", 2, 1], ["Devanshi Barot", 9, 27],
  ["Arjun Solanki", 1, 90], ["Shreya Kothari", 6, 6], ["Vivek Rathod", 15, 2],
];

// Fictional café with ~3 months of history, relative to now so the demo always looks current.
export function seed(now = Date.now()) {
  const need = 6;
  const customers = SAMPLE.map(([name, visits, since, bdayIn], i) => {
    const earned = Math.floor(visits / need);
    return {
      phone: "9825" + String(100000 + i * 7919).slice(-6), name,
      bday: bdayIn != null ? mmdd(now + bdayIn * DAY) : i % 5 === 4 ? "" : mmdd(now + (30 + ((i * 37) % 300)) * DAY),
      stamps: visits % need, visits, earned, redeemed: earned - (earned && i % 4 === 0 ? 1 : 0),
      joined: now - (since + visits * 6 + 10) * DAY, last: now - since * DAY - (i % 9) * 36e5,
    };
  });
  return {
    _id: SHOP.id, date: today(now), customers,
    rule: { stamps: need, reward: "Free coffee of your choice" },
    bdayOffer: "a free slice of cake with any coffee this week",
  };
}

const find = (s, phone) => s.customers.find((c) => c.phone === phone);
const firstName = (n) => (n || "").split(" ")[0];

// Returns an error string, or mutates state and returns null. Results for the caller go on `body`.
export function apply(s, action, body = {}, now = Date.now()) {
  if (action === "rule") {
    const stamps = Number(body.stamps), reward = String(body.reward || "").trim(), offer = String(body.bdayOffer || "").trim();
    if (!Number.isInteger(stamps) || stamps < 3 || stamps > 12) return "Stamps needed must be between 3 and 12";
    if (reward.length < 2 || reward.length > 40) return "Reward name must be 2 to 40 characters";
    if (offer.length > 80) return "Birthday offer is too long";
    s.rule = { stamps, reward };
    if (offer) s.bdayOffer = offer;
    return null;
  }

  const phone = cleanPhone(body.phone);
  if (!validPhone(phone)) return "Please enter a valid mobile number";
  body.phone = phone;
  let c = find(s, phone);

  if (action === "join" || action === "stamp") {
    const name = String(body.name || "").trim().slice(0, 40);
    const bday = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(body.bday) ? body.bday : "";
    if (!c) s.customers.push((c = { phone, name, bday, stamps: 0, visits: 0, earned: 0, redeemed: 0, joined: now, last: null }));
    else { if (name && !c.name) c.name = name; if (bday && !c.bday) c.bday = bday; }
    if (action === "stamp") {
      c.stamps = Math.min(c.stamps, s.rule.stamps) + 1;
      c.visits += 1;
      c.last = now;
      if (c.stamps >= s.rule.stamps) { c.stamps = 0; c.earned += 1; body.reward = true; }
    }
    body.customer = { ...c };
    return null;
  }
  if (action === "redeem") {
    if (!c) return "Customer not found";
    if (c.earned <= c.redeemed) return "No reward waiting for this customer";
    c.redeemed += 1;
    return null;
  }
  return "Unknown action";
}

// What anyone with the card link sees: first name and progress only.
export function publicCard(s, phone) {
  const c = find(s, cleanPhone(phone));
  if (!c) return null;
  return {
    shop: SHOP, rule: s.rule, name: firstName(c.name),
    stamps: Math.min(c.stamps, s.rule.stamps), ready: c.earned - c.redeemed, earned: c.earned, visits: c.visits, last: c.last,
  };
}

export function ownerView(s, now = Date.now()) {
  const cs = [...s.customers].sort((a, b) => (b.last || 0) - (a.last || 0));
  const birthdays = [];
  for (const c of cs) for (let d = 0; d < 8; d++) if (c.bday && c.bday === mmdd(now + d * DAY)) birthdays.push({ ...c, inDays: d });
  birthdays.sort((a, b) => a.inDays - b.inDays);
  return {
    shop: SHOP, rule: s.rule, bdayOffer: s.bdayOffer, now, customers: cs, birthdays,
    missed: cs.filter((c) => c.last && now - c.last > 30 * DAY).reverse(),
    stats: {
      customers: cs.length,
      repeat: cs.filter((c) => c.visits >= 2).length,
      active: cs.filter((c) => c.last && now - c.last <= 30 * DAY).length,
      given: cs.reduce((a, c) => a + c.redeemed, 0),
      ready: cs.reduce((a, c) => a + c.earned - c.redeemed, 0),
    },
  };
}
