"use client";

import { useEffect, useRef } from "react";

export function useCatalogReveal(resultsKey: string) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.location.hash.startsWith("#plato-")) return;
    const target = document.getElementById(window.location.hash.slice(1)) ?? document.getElementById("carta");
    const frame = requestAnimationFrame(() => {
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [resultsKey]);

  useEffect(() => {
    const results = container.current;
    if (!results || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-revealed", "true");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px 24px 0px" });
    for (const element of results.querySelectorAll("[data-catalog-reveal]")) observer.observe(element);

    return () => observer.disconnect();
  }, [resultsKey]);

  return container;
}
