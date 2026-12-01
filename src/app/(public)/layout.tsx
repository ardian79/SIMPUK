import { PublicNavbar } from "@/components/public/public-navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 no-print">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-semibold text-slate-700">
            SIMPUK — Sistem Monitoring Pupuk Bersubsidi
          </p>
          <p>
            Pilot Project Desa Silo, Kabupaten Jember · Pertanian Industrial Berkelanjutan (PIB)
          </p>
        </div>
      </footer>
    </div>
  );
}
