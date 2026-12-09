import type { Keyed, PillBandSection } from "@kneaders/content";
import { Button } from "../ui/button";
import { Container } from "../ui/container";
import { Reveal } from "../ui/reveal";
import { Section, type Surface } from "../ui/section";

/**
 * A centered callout (home "Rewards"): a condensed kicker over the sage banner
 * title, the copy beside a trophy mark, and one button.
 */
export function PillBand({ kicker, title, body, cta, surface }: Keyed<PillBandSection> & { surface?: Surface }) {
  return (
    <Section block="pillBand" surface={surface} size="small">
      <Container>
        <Reveal className="flex flex-col items-center text-center">
          <h2 className="flex flex-col items-center gap-1">
            {kicker && <span className="type-banner-sub">{kicker} </span>}
            <span className="type-banner text-k-sage-bright">{title}</span>
          </h2>
          {body && (
            <div className="mt-7 flex items-center gap-6 text-left sm:gap-8">
              <Trophy />
              <span aria-hidden className="h-[72px] w-px shrink-0 bg-k-sage-bright" />
              <p className="type-lede max-w-[560px] text-k-ink">{body}</p>
            </div>
          )}
          {cta && (
            <Button href={cta.href} className="mt-7">
              {cta.label}
            </Button>
          )}
        </Reveal>
      </Container>
    </Section>
  );
}

function Trophy() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 56 52"
      className="h-[50px] w-[54px] shrink-0 text-k-sage-bright"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 4h26v13a13 13 0 0 1-26 0V4Z" />
      <path d="M15 8H4v4a10 10 0 0 0 11.6 9.9M41 8h11v4a10 10 0 0 1-11.6 9.9" />
      <path d="M28 30v17M17 48h22" />
    </svg>
  );
}
