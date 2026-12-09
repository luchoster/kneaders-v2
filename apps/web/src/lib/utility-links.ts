import type {
  Cta,
  HeaderLink,
  Keyed,
  SiteSettings,
  SocialNetwork,
} from "@kneaders/content";

export interface SocialLink {
  network: SocialNetwork;
  label: string;
  href: string;
}

const networks: [SocialNetwork, string][] = [
  ["instagram", "Instagram"],
  ["tiktok", "TikTok"],
  ["facebook", "Facebook"],
  ["youtube", "YouTube"],
  ["pinterest", "Pinterest"],
  ["x", "X"],
];
const networkLabel = Object.fromEntries(
  networks.map(([n, label]) => [n, label]),
) as Record<SocialNetwork, string>;

const usable = <T extends Cta>(links: T[] | null | undefined) =>
  (links ?? []).filter((l) => l?.label && l?.href);

/**
 * What the header shows, from Site settings: the top strip's links, the links
 * beside the navigation, and the social icons. Each list is the editor's to
 * fill, and the header draws exactly what is in it, in that order. There are
 * no built-in defaults: an empty list shows nothing.
 */
export function headerContent(settings: SiteSettings) {
  const socials: SocialLink[] = (settings.socialLinks ?? [])
    .filter((s) => s?.url && networkLabel[s.network])
    .map((s) => ({ network: s.network, label: networkLabel[s.network], href: s.url }));

  const topBar: Keyed<HeaderLink>[] = usable(settings.topBarLinks);
  const header: Keyed<HeaderLink>[] = usable(settings.headerLinks);

  return { socials, topBar, header };
}
