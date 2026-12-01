import { Suspense } from "react";
import { TicketTracker } from "@/components/public/ticket-tracker";

async function LacakContent({
  searchParams,
}: {
  searchParams: Promise<{ ticket?: string }>;
}) {
  const params = await searchParams;
  return <TicketTracker initialTicket={params.ticket} standalone />;
}

export default function LacakPage({
  searchParams,
}: {
  searchParams: Promise<{ ticket?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 pt-28 pb-12 text-center text-sm text-[#6E695E]">
          Memuat halaman pelacakan tiket...
        </div>
      }
    >
      <LacakContent searchParams={searchParams} />
    </Suspense>
  );
}
