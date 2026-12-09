/**
 * Decorative right-pointing chevron for links. Sized in `em` so it follows the
 * text it sits beside, and drawn in `currentColor`.
 */
export function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="0.8em"
      height="0.8em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      <path d="M6 3l5 5-5 5" />
    </svg>
  );
}
