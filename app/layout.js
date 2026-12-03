import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["wdth", "opsz"] });

export const metadata = {
  title: "Loyalty Card: digital stamp cards on WhatsApp",
  description: "Customers scan a QR and get a stamp card on their phone. Cafés and salons add stamps by phone number and win back regulars on WhatsApp.",
};

export const viewport = { themeColor: "#4a2e1b" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${bricolage.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        {/* Rubber-stamp ink: rough edge + uneven, speckled coverage. Used by .stamp-ink */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="edge" />
            <feDisplacementMap in="SourceGraphic" in2="edge" scale="3" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="3" seed="11" result="spots" />
            <feColorMatrix in="spots" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.2 2.45" result="cover" />
            <feComposite in="rough" in2="cover" operator="in" />
          </filter>
          <filter id="ink-lite" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="5" result="edge" />
            <feDisplacementMap in="SourceGraphic" in2="edge" scale="2.2" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="2" seed="2" result="spots" />
            <feColorMatrix in="spots" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2 2.1" result="cover" />
            <feComposite in="rough" in2="cover" operator="in" />
          </filter>
        </svg>
        {children}
      </body>
    </html>
  );
}
