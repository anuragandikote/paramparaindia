"use client";

import { useEffect, useState } from "react";
import { isYearEndSaleActive } from "@/data/yearEndSale";

export function useYearEndSaleActive() {
  const [active, setActive] = useState(() => isYearEndSaleActive());

  useEffect(() => {
    const tick = () => {
      const next = isYearEndSaleActive();
      setActive((current) => (current === next ? current : next));
    };
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return active;
}
