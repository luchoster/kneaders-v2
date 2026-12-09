"use client";

import type { ReactNode } from "react";
import { Link } from "react-aria-components";

/**
 * React Aria link: client-side routing for internal paths (via `Providers`),
 * a plain anchor for external / mailto / tel. Renders a real `<a href>`.
 */
export function SmartLink({
  href,
  className,
  children,
  newTab,
  ...props
}: {
  href: string;
  className?: string;
  children?: ReactNode;
  /** Open in a new tab; screen readers are told so. */
  newTab?: boolean | null;
  target?: string;
  rel?: string;
  onPress?: () => void;
  "aria-label"?: string;
  "aria-current"?: "page" | undefined;
}) {
  return (
    <Link
      href={href}
      className={className}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      {children}
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}
