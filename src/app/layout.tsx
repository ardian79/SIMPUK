import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SIMPUK — Sistem Monitoring Pupuk Bersubsidi",
  description:
    "Sistem pelacakan rantai pasok pupuk bersubsidi Kabupaten Jember — Pilot Project Desa Silo. Cek kuota e-RDKK, HET resmi, stok kios, dan pelaporan anonim.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-slate-50 text-slate-900 flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
