import type { DifferenceBandSection, Keyed } from "@kneaders/content";
import { Container } from "../ui/container";
import { Headline, headlineText } from "../ui/headline";
import { Photo } from "../ui/photo";
import { Section, type Surface } from "../ui/section";
import { Tag } from "../ui/tag";
import { TextLink } from "../ui/text-link";
import { ValueList } from "../ui/value-list";

/**
 * Story moment — one full-bleed photograph, then the tagged headline beside a
 * 2×2 of values. The link's CMS label ("Our story") is the tag; the link itself
 * reads "Read on".
 */
export function DifferenceBand({
  headline,
  image,
  values,
  cta,
  surface,
}: Keyed<DifferenceBandSection> & { surface?: Surface }) {
  return (
    <Section block="differenceBand" surface={surface} size="none">
      <Photo media={image} ratio="21/9" className="rounded-none! max-md:aspect-[3/2]" sizes="100vw" />
      <Container className="py-(--k-section-sm-y)">
        <div className="grid grid-cols-12 gap-y-12 md:gap-x-12">
          <div className="col-span-12 flex flex-col items-start md:col-span-5">
            {cta && <Tag className="mb-6">{cta.label}</Tag>}
            <h2 className="type-h2 max-w-[340px]">
              <Headline headline={headline} />
            </h2>
            {cta && (
              <TextLink href={cta.href} className="mt-6">
                Read on<span className="sr-only">: {headlineText(headline)}</span>
              </TextLink>
            )}
          </div>
          {values?.length > 0 && <ValueList values={values} className="col-span-12 md:col-span-7" />}
        </div>
      </Container>
    </Section>
  );
}
