"use client";

import { useState, useCallback } from "react";
import { HeroSection } from "@/components/public/hero-section";
import { QuotaChecker } from "@/components/public/quota-checker";
import { HetAndStocksBoard } from "@/components/public/het-and-stocks-board";
import { WhistleblowForm } from "@/components/public/whistleblow-form";
import { TicketTracker } from "@/components/public/ticket-tracker";

export function LandingSections() {
  const [trackedTicket, setTrackedTicket] = useState<string | undefined>(undefined);

  const handleTrackTicket = useCallback((code: string) => {
    setTrackedTicket(code);
    const el = document.getElementById("lacak");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", "/#lacak");
    }
  }, []);

  return (
    <>
      <HeroSection />
      <QuotaChecker />
      <HetAndStocksBoard />
      <WhistleblowForm onTrackTicket={handleTrackTicket} />
      <TicketTracker initialTicket={trackedTicket} />
    </>
  );
}
