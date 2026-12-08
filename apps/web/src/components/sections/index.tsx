import type { KeyedSection } from "@kneaders/content";
import type { Surface } from "../ui/section";
import { CategoryField } from "./category-field";
import { ColorBlocks } from "./color-blocks";
import { ColorCardGrid } from "./color-card-grid";
import { CtaBand } from "./cta-band";
import { DifferenceBand } from "./difference-band";
import { FeaturedPost } from "./featured-post";
import { FormSection } from "./form-section";
import { JournalStrip } from "./journal-strip";
import { MenuBoard } from "./menu-board";
import { MenuHero } from "./menu-hero";
import { NewsletterBand } from "./newsletter-band";
import { PackageGrid } from "./package-grid";
import { PageHero } from "./page-hero";
import { PillBand } from "./pill-band";
import { PostGrid } from "./post-grid";
import { PromoCarousel } from "./promo-carousel";
import { TeamGrid } from "./team-grid";
import { TicketFeature } from "./ticket-feature";
import { ValuesGrid } from "./values-grid";

/** Sections that carry the page's <h1>. */
const heroTypes = new Set<string>(["promoCarousel", "menuHero", "pageHero"]);

/** Renders a page's `sections[]` — one component per Sanity section object. */
export function PageBuilder({ sections }: { sections: KeyedSection[] | null | undefined }) {
  if (!Array.isArray(sections)) return null;
  // A full-bleed photo hero sits outside the rhythm: the surfaces alternate from the section after it.
  const offset = sections[0]?._type === "promoCarousel" ? 1 : 0;
  // The menu board supplies the page's <h1> when no hero does.
  const hasHero = sections.some((s) => heroTypes.has(s._type));
  return (
    <>
      {sections.map((s, i) => {
        // Sections alternate cream → white → cream.
        const surface: Surface = (i + offset) % 2 ? "white" : "cream";
        switch (s._type) {
          case "promoCarousel":
            return <PromoCarousel key={s._key} {...s} surface={surface} />;
          case "pillBand":
            return <PillBand key={s._key} {...s} surface={surface} />;
          case "categoryField":
            return <CategoryField key={s._key} {...s} surface={surface} />;
          case "colorBlocks":
            return <ColorBlocks key={s._key} {...s} surface={surface} />;
          case "differenceBand":
            return <DifferenceBand key={s._key} {...s} surface={surface} />;
          case "journalStrip":
            return <JournalStrip key={s._key} {...s} surface={surface} />;
          case "menuHero":
            return <MenuHero key={s._key} {...s} surface={surface} />;
          case "menuBoard":
            return <MenuBoard key={s._key} {...s} pageTitle={hasHero ? undefined : "Menu"} />;
          case "ctaBand":
            return <CtaBand key={s._key} {...s} surface={surface} />;
          case "pageHero":
            return <PageHero key={s._key} {...s} surface={surface} />;
          case "packageGrid":
            return <PackageGrid key={s._key} {...s} surface={surface} />;
          case "ticketFeature":
            return <TicketFeature key={s._key} {...s} surface={surface} />;
          case "formSection":
            return <FormSection key={s._key} {...s} surface={surface} />;
          case "teamGrid":
            return <TeamGrid key={s._key} {...s} surface={surface} />;
          case "valuesGrid":
            return <ValuesGrid key={s._key} {...s} surface={surface} />;
          case "featuredPost":
            return <FeaturedPost key={s._key} {...s} surface={surface} />;
          case "postGrid":
            return <PostGrid key={s._key} {...s} surface={surface} />;
          case "newsletterBand":
            return <NewsletterBand key={s._key} {...s} surface={surface} />;
          case "colorCardGrid":
            return <ColorCardGrid key={s._key} {...s} surface={surface} />;
          default: {
            const unknown = s as { _type: string; _key: string };
            if (process.env.NODE_ENV !== "production") {
              return (
                <div key={unknown._key} className="bg-k-wash p-6 text-center font-condensed text-sm uppercase text-k-ink-2">
                  Missing component for section “{unknown._type}”
                </div>
              );
            }
            return null;
          }
        }
      })}
    </>
  );
}
