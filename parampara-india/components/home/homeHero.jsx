"use client";

import { useState } from "react";
import Banner from "@/components/home/banner";
import YearEndSaleHero from "@/components/home/yearEndSaleHero";
import { isYearEndSaleActive } from "@/data/yearEndSale";

export default function HomeHero() {
  const [active, setActive] = useState(() => isYearEndSaleActive());

  if (!active) return <Banner />;

  return <YearEndSaleHero onExpire={() => setActive(false)} />;
}
