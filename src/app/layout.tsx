import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SIMPUK — Sistem Monitoring Pupuk Bersubsidi",
  description:
    "Sistem monitoring rantai pasok pupuk bersubsidi. Cek kuota e-RDKK, harga HET resmi, stok kios resmi, dan pelaporan pelanggaran secara anonim.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F7F5F0] text-[#1A1916] flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
