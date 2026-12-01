import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SIMPUK",
  description:
    "Sistem monitoring rantai pasok pupuk bersubsidi. Cek kuota e-RDKK, harga HET resmi, stok kios resmi, dan pelaporan pelanggaran secara anonim.",
  icons: {
    icon: [{ url: "/images/logo-putih.webp", type: "image/webp" }],
    shortcut: "/images/logo-putih.webp",
    apple: "/images/logo-putih.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F7F5F0] text-[#1A1916] flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
