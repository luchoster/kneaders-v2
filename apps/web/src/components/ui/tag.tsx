import type { ReactNode } from "react";
import type { Tone } from "@kneaders/content";
import { toneFill } from "@/lib/tone";

/** Filled stamp label above a headline ("SERVED ALL DAY", "OUR STORY"): white on a brand tone. */
export function Tag({ children, tone = "red", className = "" }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <span className={`type-tag ${className}`} style={{ backgroundColor: toneFill(tone) }}>
      {children}
    </span>
  );
}
