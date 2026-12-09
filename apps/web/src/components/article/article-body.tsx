import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type {
  ArticleBlock,
  ArticleImageBlock,
  IngredientListBlock,
  PortableTextBlock,
  StepListBlock,
  Tone,
  VideoEmbedBlock,
} from "@kneaders/content";
import { toneFill, toneInk } from "@/lib/tone";
import { Photo } from "../ui/photo";
import { SmartLink } from "../ui/smart-link";

const text = (b: PortableTextBlock) => b.children.map((c) => c.text).join("");

/** A YouTube watch / share link → its privacy-friendly embed address. */
function embedUrl(url: string): string | undefined {
  const id = url.match(/[?&]v=([\w-]{6,})/)?.[1] ?? url.match(/youtu\.be\/([\w-]{6,})/)?.[1] ?? url.match(/\/embed\/([\w-]{6,})/)?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
}

/** Small caps title with a short tone rule: heads the ingredient and step lists. */
function ListTitle({ children, tone }: { children: string; tone: Tone }) {
  return (
    <h2 className="type-caps mb-5 flex items-center gap-3 text-[14px]!" style={{ color: toneInk(tone) }}>
      <span aria-hidden className="h-0.5 w-7" style={{ backgroundColor: toneFill(tone) }} />
      {children}
    </h2>
  );
}

/**
 * A blog post's body: paragraphs, headings and lists, with photos, videos,
 * ingredient lists and numbered steps set between them. `tone` is the post
 * tag's colour and marks the recipe parts.
 */
export function ArticleBody({ body, tone = "sage" }: { body: ArticleBlock[]; tone?: Tone }) {
  const components: PortableTextComponents = {
    block: {
      lede: ({ children }) => <p className="mb-8 font-display text-[clamp(21px,2vw,26px)] leading-[1.45] text-k-ink">{children}</p>,
      // Body headings sit under the page <h1>: "Heading" is an <h2>, "Small heading" an <h3>.
      h2: ({ children }) => <h2 className="type-h2-sm mt-14 mb-4">{children}</h2>,
      h3: ({ children }) => <h3 className="type-h4 mt-10 mb-3">{children}</h3>,
      blockquote: ({ children }) => (
        <blockquote className="my-12 border-l-[3px] pl-7 font-display text-[clamp(22px,2.2vw,28px)] leading-[1.35] text-k-ink" style={{ borderColor: toneFill(tone) }}>
          {children}
        </blockquote>
      ),
      normal: ({ children }) => <p className="mt-5 whitespace-pre-line">{children}</p>,
    },
    list: {
      bullet: ({ children }) => <ul className="mt-5 flex list-disc flex-col gap-2 pl-5 marker:text-k-ink-3">{children}</ul>,
      number: ({ children }) => <ol className="mt-5 flex list-decimal flex-col gap-2 pl-5 marker:font-medium marker:text-k-ink-3">{children}</ol>,
    },
    listItem: ({ children }) => <li className="pl-1">{children}</li>,
    marks: {
      link: ({ children, value }) => (
        <SmartLink
          href={(value as { href: string }).href}
          newTab={(value as { newTab?: boolean }).newTab}
          className="text-k-ink underline decoration-k-accent decoration-1 underline-offset-4 transition-colors duration-200 hover:text-k-accent"
        >
          {children}
        </SmartLink>
      ),
    },
    types: {
      articleImage: ({ value }: { value: ArticleImageBlock }) => (
        <figure className="my-10">
          <Photo media={value.image} ratio="3/2" sizes="(min-width: 1024px) 720px, 92vw" />
          {value.caption && <figcaption className="type-meta mt-3">{value.caption}</figcaption>}
        </figure>
      ),
      videoEmbed: ({ value }: { value: VideoEmbedBlock }) => {
        const src = embedUrl(value.url);
        if (!src) return null;
        return (
          <div className="my-10 aspect-video overflow-hidden rounded-[4px] bg-k-wash">
            <iframe
              src={src}
              title={`Video: ${value.title}`}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="size-full border-0"
            />
          </div>
        );
      },
      ingredientList: ({ value }: { value: IngredientListBlock }) => (
        <section className="my-10 rounded-[4px] border-l-[7px] bg-k-bg px-6 py-7 sm:px-8" style={{ borderColor: toneFill(tone) }}>
          <ListTitle tone={tone}>{value.title || "Ingredients"}</ListTitle>
          <ul className="grid gap-x-10 text-[17px] leading-[1.5] text-k-ink sm:grid-cols-2">
            {value.items.map((item, i) => (
              <li key={i} className="border-t border-k-line py-2.5">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ),
      stepList: ({ value }: { value: StepListBlock }) => (
        <section className="my-10">
          <ListTitle tone={tone}>{value.title || "Directions"}</ListTitle>
          <ol className="flex flex-col">
            {value.steps.map((step, i) => (
              <li key={i} className="grid grid-cols-[2.75rem_1fr] items-baseline gap-x-2 border-t border-k-line py-4 first:border-0 first:pt-0">
                <span aria-hidden className="font-display text-[26px] leading-none font-semibold" style={{ color: toneInk(tone) }}>
                  {i + 1}
                </span>
                <span className="whitespace-pre-line">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      ),
    },
  };

  return <PortableText value={body} components={components} />;
}

/** The "Heading"-level headings, for the article's contents list. */
export const articleHeadings = (body: ArticleBlock[] = []) =>
  body
    .filter((b): b is PortableTextBlock => b._type === "block" && b.style === "h2")
    .map((b) => ({ key: b._key, text: text(b) }));
