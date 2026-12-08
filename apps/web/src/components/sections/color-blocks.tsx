import type { ColorBlocksSection, Keyed } from "@kneaders/content";
import { toneFill } from "@/lib/tone";
import { Container } from "../ui/container";
import { Photo } from "../ui/photo";
import { Reveal } from "../ui/reveal";
import { Section, type Surface } from "../ui/section";
import { TextLink } from "../ui/text-link";

/**
 * Two panels side by side (home "order ahead / catering", story "giving /
 * careers"): a 3:2 photo with the panel's tone down its left edge, a title in
 * that tone, a short paragraph and one link. A panel without a photo opens
 * with a rule in its tone instead.
 */
export function ColorBlocks({ blocks, surface }: Keyed<ColorBlocksSection> & { surface?: Surface }) {
  return (
    <Section block="colorBlocks" surface={surface} size="small">
      <Container className="grid grid-cols-1 gap-x-[50px] gap-y-16 md:grid-cols-2">
        {blocks?.map((b, i) => {
          const color = toneFill(b.tone);
          return (
            <Reveal key={b._key} delay={i * 100} className="group/card relative flex flex-col gap-6">
              {b.image ? (
                <div className="overflow-hidden rounded-[4px] border-l-[7px]" style={{ borderColor: color }}>
                  <Photo
                    media={b.image}
                    ratio="3/2"
                    sizes="(min-width: 1280px) 590px, (min-width: 768px) 45vw, 100vw"
                    className="rounded-none!"
                  />
                </div>
              ) : (
                <div aria-hidden className="h-[3px]" style={{ backgroundColor: color }} />
              )}
              <div className="flex max-w-[480px] flex-col items-start gap-3">
                {/* 26px and up: large text, so the full-strength tone meets 3:1. */}
                <h2 className="type-h2-sm" style={{ color }}>
                  {b.title}
                </h2>
                {b.body && <p className="type-body text-k-ink">{b.body}</p>}
                {b.cta && (
                  <TextLink href={b.cta.href} stretched className="mt-2">
                    {b.cta.label}
                  </TextLink>
                )}
              </div>
            </Reveal>
          );
        })}
      </Container>
    </Section>
  );
}
