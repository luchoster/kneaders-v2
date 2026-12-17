"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button as AriaButton } from "react-aria-components";
import type { HeaderLink, Keyed, SiteSettings } from "@kneaders/content";
import { Button } from "../ui/button";
import { Container } from "../ui/container";
import { SmartLink } from "../ui/smart-link";
import { ExternalArrow, LinkIcon } from "../ui/link-icons";
import { Wordmark } from "./wordmark";

/** The editor's button color → the button variant that draws it. */
const buttonVariant = { green: "primary", dark: "ink", light: "quiet" } as const;

const menuItem = {
  closed: { opacity: 0, y: -8 },
  open: { opacity: 1, y: 0 },
};

/** One of the editor's header links, with its optional icon and "leaves this site" arrow. */
function LinkContent({ link }: { link: HeaderLink }) {
  return (
    <>
      <LinkIcon icon={link.icon} />
      {link.label}
      {link.externalArrow && <ExternalArrow />}
    </>
  );
}

export function Nav({
  settings,
  active,
  actions = [],
  drawerLinks = [],
}: {
  settings: SiteSettings;
  active?: string;
  /** The editor's links and buttons to the right of the navigation, in their order. */
  actions?: Keyed<HeaderLink>[];
  /** Top-strip text links, repeated in the mobile menu because phones hide them in the strip. */
  drawerLinks?: Keyed<HeaderLink>[];
}) {
  const reduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  /** The desktop nav link under the pointer or keyboard focus, by `_key`. */
  // A link is current only when both it and the page name the same key: a page or link without one matches nothing.
  const isActive = (key?: string | null) => Boolean(active && key && active === key);
  const [pointed, setPointed] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape closes the mobile menu and hands focus back to its toggle.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const { navLinks } = settings;
  const itemTransition = { duration: reduceMotion ? 0 : 0.26 };

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        scrolled
          ? "border-k-line bg-k-bg/94 backdrop-blur-[10px]"
          : "border-transparent bg-k-bg"
      }`}
    >
      <Container className="flex h-(--k-header-h) items-center justify-between gap-6 px-0">
        <Wordmark height={96} />
        <nav
          className="hidden items-center gap-7 min-[1200px]:flex xl:gap-10"
          aria-label="Primary"
          onPointerLeave={() => setPointed(null)}
          onBlur={() => setPointed(null)}
        >
          {navLinks.map((l) => {
            const isCurrent = isActive(l.key);
            // One underline for the whole menu: it rests under the current page and glides to
            // whichever link is hovered or focused, then back.
            const underlined = pointed ? pointed === l._key : isCurrent;
            return (
              <span
                key={l._key}
                className="relative py-2"
                onPointerEnter={() => setPointed(l._key)}
                onFocus={() => setPointed(l._key)}
              >
                <SmartLink
                  href={l.href}
                  newTab={l.newTab}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`nav-link whitespace-nowrap aria-[current=page]:no-underline ${underlined ? "text-k-accent" : ""}`}
                >
                  {l.label}
                </SmartLink>
                {underlined && (
                  <motion.span
                    aria-hidden
                    layoutId="nav-underline"
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-k-accent"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      layout: reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 },
                      opacity: { duration: reduceMotion ? 0 : 0.2 },
                    }}
                  />
                )}
              </span>
            );
          })}
        </nav>
        <div className="hidden items-center gap-5 min-[1200px]:flex">
          {actions.map((l) => (
            <Fragment key={l._key}>
              {l.style === "button" ? (
                <Button href={l.href} newTab={l.newTab} variant={buttonVariant[l.buttonColor ?? "green"]} size="sm">
                  <LinkContent link={l} />
                </Button>
              ) : (
                <SmartLink href={l.href} newTab={l.newTab} className="nav-link inline-flex items-center gap-1.5">
                  <LinkContent link={l} />
                </SmartLink>
              )}
            </Fragment>
          ))}
        </div>
        <AriaButton
          ref={toggleRef}
          className="inline-flex cursor-pointer items-center rounded-full border border-k-line-strong px-4 py-[9px] font-display text-xs font-bold tracking-[0.14em] text-k-ink uppercase transition-colors duration-[250ms] hover:border-k-ink min-[1200px]:hidden"
          onPress={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? "Close" : "Menu"}
        </AriaButton>
      </Container>
      <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            className="overflow-hidden border-t border-k-line bg-k-bg min-[1200px]:hidden"
            initial="closed"
            animate="open"
            exit="closed"
            variants={{
              closed: { height: 0, opacity: 0 },
              open: { height: "auto", opacity: 1 },
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.32,
              ease: [0.22, 1, 0.36, 1],
              staggerChildren: reduceMotion ? 0 : 0.035,
              delayChildren: reduceMotion ? 0 : 0.04,
            }}
          >
            <Container className="flex flex-col gap-4 pt-5 pb-6">
              {navLinks.map((l) => (
                <motion.div key={l._key} variants={menuItem} transition={itemTransition}>
                  <SmartLink
                    href={l.href}
                    newTab={l.newTab}
                    onPress={() => setOpen(false)}
                    aria-current={isActive(l.key) ? "page" : undefined}
                    className="type-h4"
                  >
                    {l.label}
                  </SmartLink>
                </motion.div>
              ))}
              {[...actions, ...drawerLinks]
                .filter((l) => l.style !== "button")
                .map((l) => (
                  <motion.div key={l._key} variants={menuItem} transition={itemTransition}>
                    <SmartLink
                      href={l.href}
                      newTab={l.newTab}
                      onPress={() => setOpen(false)}
                      className="type-h4 inline-flex items-center gap-2"
                    >
                      <LinkContent link={l} />
                    </SmartLink>
                  </motion.div>
                ))}
              {actions.some((l) => l.style === "button") && (
                <motion.div
                  variants={menuItem}
                  transition={itemTransition}
                  className="mt-2 flex flex-wrap gap-3"
                >
                  {actions
                    .filter((l) => l.style === "button")
                    .map((l) => (
                      <Button key={l._key} href={l.href} newTab={l.newTab} variant={buttonVariant[l.buttonColor ?? "green"]}>
                        <LinkContent link={l} />
                      </Button>
                    ))}
                </motion.div>
              )}
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
