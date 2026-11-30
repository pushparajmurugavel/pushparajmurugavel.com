"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function SubpageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(".theme-subpage [data-theme-reveal]"),
    ).filter((section) => !section.matches(":first-child"));

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      sections.forEach((section) =>
        section.classList.add("is-reveal-ready", "is-revealed"),
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -35px 0px" },
    );

    sections.forEach((section, index) => {
      section.style.setProperty("--reveal-delay", `${(index % 3) * 90}ms`);
      section.classList.add("is-reveal-ready");
      observer.observe(section);
    });

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
