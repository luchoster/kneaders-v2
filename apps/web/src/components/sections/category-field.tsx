import { categoryTone, type CategoryFieldSection, type Keyed } from "@kneaders/content";
import { toneFill } from "@/lib/tone";
import { Container } from "../ui/container";
import { Photo } from "../ui/photo";
import { Reveal } from "../ui/reveal";
import { Section, type Surface } from "../ui/section";
import { SmartLink } from "../ui/smart-link";
import { TextLink } from "../ui/text-link";

/**
 * The tagline as the design sets it: a gold banner line and a condensed line
 * beneath. The CMS stores one sentence, so it is split at its first comma
 * ("Scratch-made artisan breads, baked in Italian hearthstone ovens.").
 */
function splitTagline(tagline: string) {
  const at = tagline.indexOf(",");
  if (at < 0) return { lead: tagline.replace(/\.$/, ""), rest: "" };
  return { lead: tagline.slice(0, at).trim(), rest: tagline.slice(at + 1).trim().replace(/\.$/, "") };
}

/**
 * Explore the menu — the banner heading over portrait photo tiles, one per
 * menu category. Each tile carries its category's color down the left edge and
 * its name over the foot of the photo.
 */
export function CategoryField({ tiles, tagline, cta, surface }: Keyed<CategoryFieldSection> & { surface?: Surface }) {
  const heading = tagline ? splitTagline(tagline) : null;
  return (
    <Section block="categoryField" surface={surface} size="small">
      <Container>
        {(heading || cta) && (
          <Reveal className="mb-12 flex flex-col items-center gap-5 text-center">
            {heading && (
              <h2 className="flex flex-col items-center gap-2.5">
                <span className="type-banner">{heading.lead}</span>
                {/* The comma the visual split drops is kept for screen readers. */}
                {heading.rest && (
                  <>
                    <span className="sr-only">, </span>
                    <span className="type-banner-sub">{heading.rest}</span>
                  </>
                )}
              </h2>
            )}
            {cta && <TextLink href={cta.href}>{cta.label}</TextLink>}
          </Reveal>
        )}
        <ul className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4 lg:gap-[30px]">
          {tiles?.map((c, i) => (
            <Reveal
              as="li"
              key={c._key}
              delay={(i % 4) * 70}
              className="group/card relative overflow-hidden rounded-[4px] border-l-[7px]"
              style={{ borderColor: toneFill(categoryTone(c.category)) }}
            >
              {/* The label over it names the tile, so the photo is decorative. */}
              <Photo
                media={c.image}
                alt=""
                ratio="4/5"
                sizes="(min-width: 1280px) 280px, (min-width: 768px) 22vw, 45vw"
                className="rounded-none!"
              />
              {/* Dark foot so the white label keeps its contrast on any photo. */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-k-ink/85 via-k-ink/55 via-35% to-transparent"
              />
              <SmartLink
                href={`/menu#${c.category}`}
                // The tile clips an outside ring, so focus draws inside it: white between two dark bands.
                className="type-caps absolute inset-0 flex items-end gap-2 px-4 pb-5 text-[13px]! text-white focus-visible:shadow-[inset_0_0_0_6px_var(--color-k-ink)] focus-visible:outline-white focus-visible:-outline-offset-4 sm:text-[17px]!"
              >
                {c.label}
                <span aria-hidden className="transition-transform duration-[250ms] group-hover/card:translate-x-[3px]">
                  &gt;
                </span>
              </SmartLink>
            </Reveal>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
