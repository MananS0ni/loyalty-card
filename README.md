# Loyalty Card on WhatsApp

Digital stamp card for cafés, salons and bakeries: customers scan a counter QR and keep their stamp card on their phone; the owner adds stamps by mobile number, sets reward rules, and wins back regulars with ready WhatsApp messages.

Portfolio demo. Brew Bros Café, Ahmedabad is a fictional café with sample data that resets every day (IST).

![Owner dashboard](screenshots/dashboard-desktop.jpg)

<img src="screenshots/card-phone.jpg" alt="Customer stamp card" width="300"> <img src="screenshots/we-miss-you.jpg" alt="We miss you list" width="520">

## Screens

| URL | Screen |
|---|---|
| `/` | Landing page with one-click "Try the demo" |
| `/join` | Customer sign-up (what the counter QR opens) |
| `/card/9825100000` | Customer stamp card (polls every 8 s, reward banner, WhatsApp share) |
| `/login` → `/dashboard` | Owner: add stamp, give reward, reward rules, counter QR, stats, customer list, "We miss you" (30+ days), birthdays this week |

Demo login: `owner@brewbros.demo` / `demo1234` (or the one-click button).

## Run locally

```
npm install
npm run dev      # http://localhost:3002
npm test         # loyalty logic self-check
```

No database needed locally: without `MONGODB_URI` the data lives in memory and resets when the server restarts.

## Deploy on Vercel

1. Push this folder to a GitHub repo.
2. MongoDB Atlas (free M0): create a cluster, a database user, and allow access from `0.0.0.0/0`. Copy the connection string.
3. vercel.com → Add New → Project → import the repo.
4. Environment variables: `MONGODB_URI`. Optional: `OWNER_EMAIL`, `OWNER_PASSWORD`.
5. Deploy. Open `/dashboard` and `/join` on your phone to check.

Set `MONGODB_URI` on Vercel: without it each serverless instance keeps its own in-memory data.

## Notes for a real shop

- Owner login is a demo cookie. A real client needs proper accounts (hashed passwords, signed session).
- Card links use the phone number; anyone who knows a number can see its stamp count (first name only). Use a random card id for a real shop.
- WhatsApp uses `wa.me` links (free, owner taps to send). The WhatsApp Business API can replace them for automatic messages.
- One shop per deployment. Multi-shop = key the document by shop id.
