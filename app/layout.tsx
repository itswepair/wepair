// app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import { inter, lora } from "./fonts"; // ✅ On importe depuis fonts.ts
import Header from "./components/Header";
import Footer from "./components/Footer";

export const metadata: Metadata = {
  title: "WePair",
  description: "Magazine communautaire des au pairs",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${inter.className} min-h-screen flex flex-col bg-[var(--color-shell-light)] text-ink`}>
        {/* ---- HEADER GLOBAL ---- */}
        <Header />

        {/* ---- CONTENU PRINCIPAL ---- */}
        {/* Le padding-top compense la hauteur du header sticky */}
        <main className="flex-1">
          {children}
        </main>

        {/* ---- FOOTER GLOBAL ---- */}
        <Footer />
      </body>
    </html>
  );
}

export { lora };