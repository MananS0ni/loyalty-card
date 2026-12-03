import { Fraunces, Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["SOFT", "WONK", "opsz"], style: ["normal", "italic"] });

export const metadata = {
  title: "Loyalty Card: digital stamp cards on WhatsApp",
  description: "Customers scan a QR and get a stamp card on their phone. Cafés and salons add stamps by phone number and win back regulars on WhatsApp.",
};

export const viewport = { themeColor: "#5c3a22" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        {/* Rough rubber-stamp edge, used by .stamp-ink */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" /><feDisplacementMap in="SourceGraphic" scale="2.6" /></filter>
        </svg>
        {children}
      </body>
    </html>
  );
}
