import type { HeaderLink, Keyed } from "@kneaders/content";
import type { SocialLink } from "@/lib/utility-links";
import { ExternalArrow, LinkIcon } from "../ui/link-icons";
import { SocialIcons } from "../ui/social-icons";
import { SmartLink } from "../ui/smart-link";

const focus =
  "rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/**
 * The sage bar above the header: the announcement in the middle and, on the
 * right, the editor's links and buttons followed by the social icons. A link
 * styled as a button is a cream pill; text links move into the mobile menu on
 * phones.
 */
export function TopBar({
  items,
  socials,
  links,
}: {
  items: string[];
  socials: SocialLink[];
  links: Keyed<HeaderLink>[];
}) {
  const shown = items?.filter(Boolean).slice(0, 2) ?? [];
  const from = ["flex", "hidden xl:flex"];
  return (
    <div className="bg-k-sage font-body text-[13.5px] leading-[1.5] font-medium tracking-[0.01em] text-white">
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 items-center gap-x-6 px-(--k-gutter) lg:grid-cols-[1fr_auto_1fr]">
        {shown.length > 0 && (
          <div
            role="region"
            aria-label="Announcements"
            className="col-span-2 row-start-2 border-t border-white/25 py-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:border-0"
          >
            <ul className="flex items-center justify-center gap-x-4 text-center">
              {shown.map((text, i) => (
                <li key={text} className={`items-center gap-x-4 ${from[i]}`}>
                  {i > 0 && (
                    <span aria-hidden className="h-3.5 w-px bg-white" />
                  )}
                  {text}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="col-span-2 row-start-1 flex items-center justify-end gap-x-3 lg:col-span-1 lg:col-start-3">
        {links.length > 0 && (
          <nav
            aria-label="Quick links"
            className="py-1.5"
          >
            <ul className="flex items-center gap-x-5">
              {links.map((l) =>
                l.style === "button" ? (
                  <li key={l._key}>
                    <SmartLink
                      href={l.href}
                      newTab={l.newTab}
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 font-display text-[12px] font-bold tracking-[0.12em] whitespace-nowrap uppercase transition-colors duration-200 ${l.buttonColor === "dark" ? "bg-k-ink text-k-bg hover:bg-[#3a3334]" : "bg-k-bg text-k-ink hover:bg-white"} ${focus}`}
                    >
                      <LinkIcon icon={l.icon} />
                      {l.label}
                      {l.externalArrow && <ExternalArrow />}
                    </SmartLink>
                  </li>
                ) : (
                  <li key={l._key} className="hidden sm:block">
                    <SmartLink
                      href={l.href}
                      newTab={l.newTab}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap underline-offset-4 hover:underline ${focus} rounded-sm!`}
                    >
                      <LinkIcon icon={l.icon} />
                      {l.label}
                      {l.externalArrow && <ExternalArrow />}
                    </SmartLink>
                  </li>
                ),
              )}
            </ul>
          </nav>
        )}
          <SocialIcons
            socials={socials}
            className="-mr-2 py-1.5"
            linkClassName={`hover:bg-white/15 ${focus}`}
          />
        </div>
      </div>
    </div>
  );
}
