"use client";

import { useSyncExternalStore } from "react";
import Banner from "@/components/home/banner";
import YearEndSaleHero from "@/components/home/yearEndSaleHero";
import { isYearEndSaleActive } from "@/data/yearEndSale";

function subscribeToClock(onChange) {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}

function readSaleActive() {
  return isYearEndSaleActive();
}

/**
 * The static homepage was built while the sale was on, so the server snapshot
 * stays "active" and matches that HTML. After hydration the visitor's clock
 * decides, which hides the sale once 31 Dec 2026, 23:59 IST has passed.
 */
function readSaleActiveOnServer() {
  return true;
}

export default function HomeHero() {
  const active = useSyncExternalStore(subscribeToClock, readSaleActive, readSaleActiveOnServer);

  if (!active) return <Banner />;

  return <YearEndSaleHero />;
}
