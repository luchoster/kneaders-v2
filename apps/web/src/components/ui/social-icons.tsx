import type { ReactNode } from "react";
import type { SocialNetwork } from "@kneaders/content";
import type { SocialLink } from "@/lib/utility-links";
import { SmartLink } from "./smart-link";

/** Brand glyphs on a 24×24 grid, drawn in `currentColor`. */
export const socialGlyphs: Record<SocialNetwork, ReactNode> = {
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.6" />
      <circle cx="12" cy="12" r="3.9" />
      <circle cx="17" cy="7" r="1.1" fill="currentColor" stroke="none" />
    </g>
  ),
  tiktok: (
    <path
      fill="currentColor"
      d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"
    />
  ),
  facebook: (
    <path
      fill="currentColor"
      d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.4H7.6V14h2.7v8z"
    />
  ),
  youtube: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M5.2 5.5h13.6A3.2 3.2 0 0 1 22 8.7v6.6a3.2 3.2 0 0 1-3.2 3.2H5.2A3.2 3.2 0 0 1 2 15.3V8.7a3.2 3.2 0 0 1 3.2-3.2zM10 8.9v6.2l5.4-3.1z"
    />
  ),
  pinterest: (
    <path
      fill="currentColor"
      d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z"
    />
  ),
  x: (
    <path
      fill="currentColor"
      d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
    />
  ),
};

/** Social profile links as logo buttons; each link is named "Kneaders on <network>". */
export function SocialIcons({
  socials,
  className = "",
  linkClassName = "",
}: {
  socials: SocialLink[];
  className?: string;
  linkClassName?: string;
}) {
  if (!socials.length) return null;
  return (
    <nav aria-label="Social media" className={className}>
      <ul className="flex items-center gap-0.5">
        {socials.map((s) => (
          <li key={s.network}>
            <SmartLink
              href={s.href}
              aria-label={`Kneaders on ${s.label}`}
              className={`flex size-9 items-center justify-center rounded-full transition-colors duration-200 ${linkClassName}`}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                aria-hidden
                focusable="false"
              >
                {socialGlyphs[s.network]}
              </svg>
            </SmartLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
