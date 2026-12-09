import { categoryTone, type Cta, type Keyed, type MenuBoardSection, type MenuCategory } from "@kneaders/content";
import { toneFill, toneInk } from "@/lib/tone";
import { Container } from "../ui/container";
import { Reveal } from "../ui/reveal";
import { RichText } from "../ui/rich-text";
import { MenuItemCard } from "./menu-item-card";
import { MenuRail } from "./menu-rail";

/** The style guide's product color-coding: the category's band, rail underline and item names. */
const tone = (c: MenuCategory) => c.tone ?? categoryTone(c.slug);

/**
 * Menu — a sticky category rail, then one section per category on a wider
 * canvas than the rest of the site. Each section opens with a full-width band
 * in the category's color that carries its name; the category's note sits
 * under the band and the portrait photo cards (two across on phones, three
 * from 1024px) start on it. Sections alternate cream and white.
 */
export function MenuBoard({
  categories = [],
  orderCta,
  pageTitle,
}: Keyed<MenuBoardSection> & {
  /** Set when no hero above the board carries the page's <h1>. */
  pageTitle?: string;
}) {
  const cats = categories.filter((c) => c.items?.length);
  return (
    <div data-cms-block="menuBoard">
      {pageTitle && <h1 className="sr-only">{pageTitle}</h1>}
      <MenuRail
        categories={cats.map((c) => ({ slug: c.slug, title: c.title, line: toneFill(tone(c)), ink: toneInk(tone(c)) }))}
      />
      {cats.map((c, i) => (
        <CategorySection key={c._id} category={c} index={i} orderCta={orderCta} />
      ))}
    </div>
  );
}

function CategorySection({ category, index, orderCta }: { category: MenuCategory; index: number; orderCta?: Cta }) {
  const t = tone(category);
  const note = "type-body max-w-[480px] text-k-ink lg:max-w-none";
  return (
    <section
      id={category.slug}
      data-cms-block={`menuBoard.${category.slug}`}
      // `--k-surface` lets the cards fade their "More" into whichever ground they sit on.
      className={`relative scroll-mt-[146px] pb-[clamp(56px,6vw,88px)] [--band:100px] ${
        index % 2 ? "bg-white [--k-surface:#ffffff]" : "bg-k-bg [--k-surface:var(--color-k-bg)]"
      }`}
    >
      <div aria-hidden className="absolute inset-x-0 top-0 h-(--band)" style={{ backgroundColor: toneFill(t) }} />
      <Container wide className="relative grid grid-cols-1 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-x-10 xl:grid-cols-[240px_minmax(0,1fr)] xl:gap-x-14">
        <div>
          <div className="flex h-(--band) items-center">
            {/* 28px and up: large text, so white meets 3:1 on every category color. */}
            <h2 className="type-h2 text-[clamp(28px,2.4vw,34px)] leading-[1.08] text-white">{category.title}</h2>
          </div>
          {category.description?.length ? (
            <RichText value={category.description} className={`${note} mt-6`} />
          ) : (
            category.subtitle && <p className={`${note} mt-6`}>{category.subtitle}</p>
          )}
        </div>
        {/* From 1024px the cards start on the band. */}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 pt-10 sm:gap-x-7 sm:gap-y-14 lg:grid-cols-3 lg:pt-6">
          {category.items.map((item, i) => (
            <Reveal as="li" key={item._key} delay={(i % 3) * 70}>
              {/* The first row of the menu is above the fold. */}
              <MenuItemCard
                item={item}
                category={category.title}
                tone={t}
                orderCta={orderCta}
                eager={index === 0 && i < 3}
              />
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
