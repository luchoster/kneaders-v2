import type { CSSProperties, ReactNode } from "react";

/** Small uppercase label above a heading: plain rust text, no fill. */
export function Eyebrow({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span className={`type-eyebrow ${className}`} style={style}>
      {children}
    </span>
  );
}
