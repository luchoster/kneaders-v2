"use client";

import type { ReactNode } from "react";
import { Button as AriaButton, Link } from "react-aria-components";
import type { Tone } from "@kneaders/content";
import { toneInk } from "@/lib/tone";

const base =
  "inline-flex items-center justify-center gap-2.5 rounded-full border font-display font-bold uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer transition-[background-color,border-color,filter] duration-[250ms]";

const variants = {
  /** Sage — the default action ("Order now", "Join now"). */
  primary: "border-transparent bg-k-sage text-white hover:bg-k-sage-hover",
  ink: "border-transparent bg-k-ink text-k-bg hover:bg-[#3a3334]",
  /** Hairline outline for secondary actions. */
  quiet: "border-k-line-strong bg-transparent text-k-ink hover:border-k-ink",
} as const;

const sizes = {
  md: "px-7 py-[15px] text-[13px]",
  sm: "px-6 py-3 text-xs",
} as const;

export interface ButtonProps {
  href?: string;
  /** With `href`: open in a new tab; screen readers are told so. */
  newTab?: boolean | null;
  children: ReactNode;
  variant?: keyof typeof variants;
  /** Fill the button with a brand tone (the hero's "Order this" follows its menu category). */
  tone?: Tone;
  size?: keyof typeof sizes;
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
}

/** Pill button in serif caps; renders a link when given an `href`. */
export function Button({
  href,
  newTab,
  children,
  variant = "primary",
  tone,
  size = "md",
  className = "",
  type = "button",
  onClick,
}: ButtonProps) {
  // A toned button uses the AA-safe shade of the tone, so its small white label stays at 4.5:1.
  const cls = `${base} ${tone ? "border-transparent text-white hover:brightness-90" : variants[variant]} ${sizes[size]} ${className}`;
  const style = tone ? { backgroundColor: toneInk(tone) } : undefined;
  if (!href) {
    return (
      <AriaButton type={type} onPress={onClick} className={cls} style={style}>
        {children}
      </AriaButton>
    );
  }
  return (
    <Link
      href={href}
      className={cls}
      style={style}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}
