"use client";
import { useEffect, useRef } from "react";

// Adds .visible to any .reveal element inside the returned ref as it scrolls into view.
// Pass a value as `dep` to re-scan when new .reveal elements are rendered (e.g. after filtering).
export function useReveal<T extends HTMLElement>(dep?: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.08 }
    );
    root.querySelectorAll(".reveal").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [dep]);
  return ref;
}
