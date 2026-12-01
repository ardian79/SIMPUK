import { QuotaChecker } from "@/components/public/quota-checker";
import { HetAndStocksBoard } from "@/components/public/het-and-stocks-board";

export default function HomePage() {
  return (
    <>
      <QuotaChecker />
      <HetAndStocksBoard />
    </>
  );
}
