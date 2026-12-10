"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function neutralizePartnerMobileThemeFix() {
  if (typeof document === "undefined") return;
  const styleEl = document.getElementById("partner-mobile-theme-fix") as HTMLStyleElement | null;
  if (styleEl) {
    styleEl.disabled = true;
    if (styleEl.textContent) {
      styleEl.textContent = "";
    }
  }
}

export default function NavigationTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentRef = useRef<string>("");

  useEffect(() => {
    neutralizePartnerMobileThemeFix();

    if (typeof MutationObserver === "undefined" || typeof document === "undefined") {
      return;
    }

    const observer = new MutationObserver(() => {
      neutralizePartnerMobileThemeFix();
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    neutralizePartnerMobileThemeFix();

    if (!currentRef.current && typeof window !== "undefined") {
      const storedCurrent = sessionStorage.getItem("lms_current_url");
      if (storedCurrent) {
        currentRef.current = storedCurrent;
      }
    }

    const query = searchParams ? searchParams.toString() : "";
    const fullPath = query ? `${pathname}?${query}` : pathname;

    if (currentRef.current && currentRef.current !== fullPath) {
      sessionStorage.setItem("lms_previous_url", currentRef.current);
    }
    currentRef.current = fullPath;
    sessionStorage.setItem("lms_current_url", fullPath);
  }, [pathname, searchParams]);

  return null;
}
