import type { Metadata } from "next";
import { Inter, Playfair_Display, Michroma } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
});

const michroma = Michroma({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-michroma",
});

export const metadata: Metadata = {

  title: {
    default: "Padmavathi Constructions | Diversified Commercial Services",
    template: "%s · Padmavathi Constructions",
  },
  description:
    "Portfolio demonstration of a multi-sector business website and worker invoice portal.",
  openGraph: {
    title: "Padmavathi Constructions",
    description:
      "Diversified commercial services partner in Karimnagar delivering construction support, consulting, data services, restaurant operations, franchise management, and digital media.",

    siteName: "Padmavathi Constructions",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${playfair.variable} ${michroma.variable} bg-slate-50 text-slate-900 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
