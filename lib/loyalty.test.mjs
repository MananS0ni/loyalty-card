import { test } from "node:test";
import assert from "node:assert/strict";
import { apply, cleanPhone, ownerView, publicCard, seed } from "./loyalty.js";

test("sample data, stamp to reward, redeem, join, rules", () => {
  const s = seed();
  const v = ownerView(s);
  assert.equal(v.stats.customers, 28);
  assert.ok(v.missed.length >= 5 && v.missed.every((c) => v.now - c.last > 30 * 864e5));
  assert.ok(v.birthdays.length >= 4);
  assert.equal(v.birthdays[0].inDays, 0);

  assert.equal(cleanPhone("+91 98250 12345"), "9825012345");

  // Riya: 14 visits → 2 stamps, 2 earned
  const riya = s.customers[0];
  for (let i = 0; i < 3; i++) apply(s, "stamp", { phone: riya.phone });
  const b = { phone: riya.phone };
  assert.equal(apply(s, "stamp", b), null);
  assert.equal(b.reward, true);
  assert.equal(publicCard(s, riya.phone).stamps, 0);
  assert.equal(riya.earned, 3);

  assert.equal(apply(s, "redeem", { phone: riya.phone }), null);
  const card = publicCard(s, riya.phone);
  assert.equal(card.name, "Riya");
  assert.equal(card.phone, undefined);

  const j = { phone: "99090 11111", name: "New Person", bday: "13-40" };
  assert.equal(apply(s, "join", j), null);
  assert.equal(j.customer.bday, "");
  assert.equal(publicCard(s, "9909011111").visits, 0);
  assert.match(apply(s, "stamp", { phone: "123" }), /valid/);
  assert.match(apply(s, "redeem", { phone: "9909011111" }), /No reward/);

  assert.match(apply(s, "rule", { stamps: 20, reward: "X coffee" }), /between/);
  assert.equal(apply(s, "rule", { stamps: 5, reward: "Free cold coffee" }), null);
  assert.equal(s.rule.stamps, 5);
});
