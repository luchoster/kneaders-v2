"use client";

import { useEffect, useState } from "react";
import { Link } from "react-aria-components";
import { Container } from "../ui/container";

export interface RailCategory {
  slug: string;
  title: string;
  /** Full-strength tone: the underline. */
  line: string;
  /** AA-safe shade of the tone: the label of the category being read. */
  ink: string;
}

/**
 * The menu's category rail. Sticks below the header and scrolls sideways on
 * its own when the categories don't fit. Every link sits on an underline in its
 * category color; the category on screen is marked bold, in that color.
 */
export function MenuRail({ categories }: { categories: RailCategory[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const sections = categories
      .map((c) => document.getElementById(c.slug))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length || !("IntersectionObserver" in window)) return;
    // A section is "current" while it crosses a line a little below the sticky header and rail.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-190px 0px -70% 0px" },
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [categories]);

  return (
    <nav
      aria-label="Menu categories"
      className="sticky top-(--k-header-h) z-40 border-t border-k-gold/60 bg-k-bg/96 backdrop-blur-[8px]"
    >
      <Container wide className="no-scrollbar fade-gutters flex items-center gap-7 overflow-x-auto py-3.5 md:justify-center-safe">
        {categories.map((c) => {
          const active = c.slug === current;
          return (
            <Link
              key={c.slug}
              href={`#${c.slug}`}
              aria-current={active ? "location" : undefined}
              className={`border-b-2 pb-0.5 font-body text-sm whitespace-nowrap transition-colors duration-200 ${
                active ? "font-bold" : "text-k-ink hover:text-k-accent"
              }`}
              style={{ borderColor: c.line, color: active ? c.ink : undefined }}
            >
              {c.title}
            </Link>
          );
        })}
      </Container>
    </nav>
  );
}
