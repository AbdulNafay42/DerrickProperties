import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";
import { ConfiguratorProvider } from "@/hooks/useConfigurator";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

// Elegant serif for headlines (single weight + italic), Inter for everything else.
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Derrick Industries — Phenolic Sheets, Flooring & Laboratory Furniture", template: "%s — Derrick Industries" },
  description:
    "Design MVP: an interactive product experience for Derrick Industries' phenolic sheets, vinyl flooring and laboratory furniture.",
  robots: { index: false, follow: false }, // demo build: keep out of search indexes
};

export const viewport: Viewport = { themeColor: "#f7f4ef", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${inter.variable}`}>
      <body>
        <a
          href="#main"
          className="label fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-accent px-5 py-3 text-on-accent focus:translate-y-0"
        >
          Skip to content
        </a>
        <ConfiguratorProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </ConfiguratorProvider>
      </body>
    </html>
  );
}
