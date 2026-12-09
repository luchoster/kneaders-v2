/**
 * One-off: fills the new header fields in Site settings (top-strip links,
 * header links, social icons) from what the settings already hold, so the
 * header looks the same once editors take over those lists.
 *
 *   pnpm --filter @kneaders/studio exec sanity exec scripts/header-links.ts --with-user-token
 *   … add `-- --dry-run` to print the values without writing.
 *
 * Writes a DRAFT of Site settings only (review and publish it in the Studio),
 * and only sets lists that are still missing, so it is safe to re-run.
 */
import { getCliClient } from "sanity/cli";

const DRY_RUN = process.argv.includes("--dry-run");
const client = getCliClient({ apiVersion: "2024-01-01" }).withConfig({ perspective: "raw" });

type Link = { _type?: string; _key?: string; label?: string; linkType?: string; url?: string; [k: string]: unknown };
type Settings = {
  _id: string;
  rewardsLink?: Link;
  orderCta?: Link;
  footer?: { columns?: { links?: Link[] }[]; legalLinks?: Link[] };
  [k: string]: unknown;
};

const NETWORKS: [string, RegExp][] = [
  ["instagram", /instagram\.com/],
  ["tiktok", /tiktok\.com/],
  ["facebook", /facebook\.com/],
  ["youtube", /youtube\.com/],
  ["pinterest", /pinterest\.com/],
  ["x", /\/\/(www\.)?(x|twitter)\.com/],
];

const docs = await client.fetch<Settings[]>(`*[_id in ["siteSettings", "drafts.siteSettings"]]`);
const published = docs.find((d) => d._id === "siteSettings");
const draft = docs.find((d) => d._id === "drafts.siteSettings");
const base = draft ?? published;
if (!base) throw new Error("No siteSettings document found");

const asHeaderLink = (link: Link, key: string, extra: object) => {
  const { _type: _t, _key: _k, ...rest } = link;
  return { ...rest, _type: "headerLink", _key: key, ...extra };
};

const footerLinks = [
  ...(base.footer?.columns ?? []).flatMap((c) => c.links ?? []),
  ...(base.footer?.legalLinks ?? []),
];
const shop = footerLinks.find((l) => /\/\/shop\./.test(l.url ?? "") && /shop|store/i.test(l.label ?? ""));

const topBarLinks = [
  // No contact page exists yet: this keeps the old plain-text path until an editor picks a page.
  { _type: "headerLink", _key: "contact", label: "Contact & Feedback", linkType: "internal", href: "/contact", style: "link", icon: "none", externalArrow: false },
  ...(shop ? [asHeaderLink(shop, "shop", { style: "button", icon: "bag", externalArrow: true })] : []),
];
const headerLinks = [
  ...(base.rewardsLink ? [asHeaderLink(base.rewardsLink, "rewards", { style: "link", icon: "none", externalArrow: false })] : []),
  ...(base.orderCta ? [asHeaderLink(base.orderCta, "order", { style: "button", icon: "none", externalArrow: false })] : []),
];
const socialLinks = NETWORKS.flatMap(([network, pattern]) => {
  const hit = footerLinks.find((l) => pattern.test(l.url ?? ""));
  return hit ? [{ _type: "socialProfile", _key: network, network, url: hit.url }] : [];
});

const values = { topBarLinks, headerLinks, socialLinks };
console.log(JSON.stringify(values, null, 2));

if (DRY_RUN) {
  console.log("Dry run: nothing written.");
} else {
  const tx = client.transaction();
  if (!draft) tx.createIfNotExists({ ...published!, _id: "drafts.siteSettings" } as never);
  tx.patch("drafts.siteSettings", (p) => p.setIfMissing(values));
  await tx.commit();
  console.log(`Wrote drafts.siteSettings (${draft ? "existing draft updated" : "new draft created"}). Publish it in the Studio.`);
}
