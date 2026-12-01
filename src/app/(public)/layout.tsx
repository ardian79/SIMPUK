import { PublicNavbar } from "@/components/public/public-navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0]">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-[#E4E0D8] bg-white py-7 text-center no-print">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#524E46]">
            Final Project Pertanian Industri Berkelanjutan
          </p>
        </div>
      </footer>
    </div>
  );
}
