"use client";

import { useState, useCallback, useEffect } from "react";
import { HeroSection } from "@/components/public/hero-section";
import { QuotaChecker } from "@/components/public/quota-checker";
import { HetAndStocksBoard } from "@/components/public/het-and-stocks-board";
import { WhistleblowForm } from "@/components/public/whistleblow-form";
import { TicketTracker } from "@/components/public/ticket-tracker";

export function LandingSections() {
  const [trackedTicket, setTrackedTicket] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!window.location.hash) return;
    const navEntry = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (navEntry?.type === "reload") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      return;
    }
    const id = window.location.hash.slice(1);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  const handleTrackTicket = useCallback((code: string) => {
    setTrackedTicket(code);
    const el = document.getElementById("lacak");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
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
