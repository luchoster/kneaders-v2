"use client";

import { useState } from "react";
import { Button } from "react-aria-components";
import type { SocialNetwork } from "@kneaders/content";
import { socialGlyphs } from "../ui/social-icons";

const btn =
  "hit-area relative [--hit-y:6px] cursor-pointer rounded-full border border-k-line-strong bg-transparent px-3.5 py-1.5 font-body text-[13px] font-medium text-k-ink transition-colors duration-[250ms] hover:border-k-ink";

const iconBtn =
  "flex size-10 cursor-pointer items-center justify-center rounded-full border border-k-line-strong bg-transparent text-k-ink transition-colors duration-[250ms] hover:border-k-ink hover:bg-k-ink hover:text-k-bg";

/** Each network's share address; `u`, `t` and `img` arrive URL-encoded. */
const networks: { network: SocialNetwork; label: string; href: (u: string, t: string, img: string) => string }[] = [
  { network: "facebook", label: "Facebook", href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  {
    network: "pinterest",
    label: "Pinterest",
    href: (u, t, img) => `https://www.pinterest.com/pin/create/button/?url=${u}&description=${t}${img ? `&media=${img}` : ""}`,
  },
  { network: "x", label: "X", href: (u, t) => `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
];

/**
 * Share row for an article: the social networks as logo buttons (each opens
 * that network's own share window in a new tab), then copy link, email, print.
 */
export function ShareButtons({ title, image }: { title: string; image?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div role="group" aria-label="Share this article" className="mt-3 flex flex-wrap gap-2">
      <div className="flex w-full gap-2">
        {networks.map((n) => (
          <Button
            key={n.network}
            aria-label={`Share on ${n.label} (opens in a new tab)`}
            className={iconBtn}
            onPress={() => {
              const enc = encodeURIComponent;
              window.open(n.href(enc(window.location.href), enc(title), image ? enc(image) : ""), "_blank", "noopener,noreferrer");
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden focusable="false">
              {socialGlyphs[n.network]}
            </svg>
          </Button>
        ))}
      </div>
      <Button
        className={btn}
        onPress={async () => {
          await navigator.clipboard?.writeText(window.location.href);
          setCopied(true);
        }}
      >
        {copied ? "Copied" : "Copy link"}
      </Button>
      <Button
        className={btn}
        onPress={() => {
          window.location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(window.location.href)}`;
        }}
      >
        Email
      </Button>
      <Button className={btn} onPress={() => window.print()}>
        Print
      </Button>
      <span role="status" className="sr-only">
        {copied && "Link copied to clipboard."}
      </span>
    </div>
  );
}
