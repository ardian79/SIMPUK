import { Suspense } from "react";
import { TicketTracker } from "@/components/public/ticket-tracker";

async function LacakContent({
  searchParams,
}: {
  searchParams: Promise<{ ticket?: string }>;
}) {
  const params = await searchParams;
  return <TicketTracker initialTicket={params.ticket} />;
}

export default function LacakPage({
  searchParams,
}: {
  searchParams: Promise<{ ticket?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-slate-500">
          Memuat halaman pelacakan tiket...
        </div>
      }
    >
      <LacakContent searchParams={searchParams} />
    </Suspense>
  );
}
