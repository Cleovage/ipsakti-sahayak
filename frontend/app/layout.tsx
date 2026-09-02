import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "IP-SAKTI Sahayak",
  title: "IP-SAKTI Sahayak — Ayurveda IP Assistant",
  description:
    "Multilingual, source-cited RAG assistant for Ayurveda intellectual-property and regulatory guidance (SIH 2026).",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="min-h-screen antialiased [-webkit-font-smoothing:antialiased]">
        <div className="aurora" aria-hidden="true">
          <div className="sun" />
        </div>
        {children}
      </body>
    </html>
  );
}
