import type { ReactNode } from "react";
import type { HeaderLink } from "@kneaders/content";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

type IconName = Exclude<NonNullable<HeaderLink["icon"]>, "none">;

/** Line icons on a 24×24 grid. The names match the "Icon before the label" options in the Studio. */
const icons: Record<IconName, ReactNode> = {
  bag: (
    <>
      <path d="M5 8h14l-1 12H6L5 8z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </>
  ),
  utensils: (
    <>
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
    </>
  ),
  gift: (
    <>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.500-5a2.5 2.5 0 0 1 0 5" />
    </>
  ),
  star: <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
  heart: (
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  ),
  pin: (
    <>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  mail: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </>
  ),
};

/** The optional leading icon of a header link. */
export function LinkIcon({ icon }: { icon: HeaderLink["icon"] }) {
  if (!icon || icon === "none" || !icons[icon]) return null;
  return (
    <svg viewBox="0 0 24 24" width="1.25em" height="1.25em" strokeWidth="2" className="shrink-0" {...stroke}>
      {icons[icon]}
    </svg>
  );
}

/** The "leaves this site" arrow, with the same message for screen readers. */
export function ExternalArrow() {
  return (
    <>
      <svg viewBox="0 0 24 24" width="1em" height="1em" strokeWidth="2.4" className="shrink-0" {...stroke}>
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
      <span className="sr-only">(external site)</span>
    </>
  );
}
