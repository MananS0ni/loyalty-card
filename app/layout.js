import { Fraunces, Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

export const metadata = {
  title: "Loyalty Card: digital stamp cards on WhatsApp",
  description: "Customers scan a QR and get a stamp card on their phone. Cafés and salons add stamps by phone number and win back regulars on WhatsApp.",
};

export const viewport = { themeColor: "#6b4226" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
