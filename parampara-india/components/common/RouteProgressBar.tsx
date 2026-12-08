"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { PageLoader } from "@/components/common/PageLoader";

const MIN_DISPLAY_MS = 500;

export function RouteProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const startedAtRef = useRef<number>(0);

  useEffect(() => {
    if (!visible) return undefined;
    const elapsed = Date.now() - startedAtRef.current;
    const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, remaining);

    return () => window.clearTimeout(timer);
  }, [pathname, searchParams, visible]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        target.target === "_blank"
      ) {
        return;
      }
      if (href !== pathname) {
        startedAtRef.current = Date.now();
        setVisible(true);
      }
    }

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [pathname]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-[#FAF7F2]/95 backdrop-blur-sm">
      <PageLoader label="Loading Parampara India..." />
    </div>
  );
}
