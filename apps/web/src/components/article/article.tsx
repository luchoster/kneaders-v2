import { journalTagTone, type PostDetail } from "@kneaders/content";
import { formatDate } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { PostCard } from "../sections/post-grid";
import { Chevron } from "../ui/chevron";
import { Container } from "../ui/container";
import { Eyebrow } from "../ui/eyebrow";
import { Photo } from "../ui/photo";
import { Reveal } from "../ui/reveal";
import { Section } from "../ui/section";
import { SmartLink } from "../ui/smart-link";
import { Tag } from "../ui/tag";
import { ArticleBody, articleHeadings } from "./article-body";
import { ShareButtons } from "./share-buttons";

/** Journal article template: centered intro, one wide photograph, then the long read. */
export function Article({ post, indexPath }: { post: PostDetail; indexPath?: string }) {
  const headings = articleHeadings(post.body);
  const date = formatDate(post.publishedAt);
  const tone = journalTagTone(post.tag);

  return (
    <>
      <Section block="article.hero" size="none">
        <Container narrow className="pt-[clamp(40px,5vw,72px)] pb-[clamp(48px,6vw,80px)]">
          <Reveal immediate className="flex flex-col items-center gap-6 text-center">
            {indexPath && (
              <SmartLink href={indexPath} className="type-meta inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-k-ink">
                <Chevron className="rotate-180" />
                All recipes &amp; stories
              </SmartLink>
            )}
            <Tag tone={tone}>{post.tag}</Tag>
            <h1 className="type-h1">{post.title}</h1>
            <p className="type-meta">{[date, post.readTime && `${post.readTime} read`, post.author && `By ${post.author}`].filter(Boolean).join("  ·  ")}</p>
          </Reveal>
        </Container>
        <Container>
          <Reveal immediate delay={120}>
            <Photo
              media={post.image}
              alt={post.image?.alt ?? ""}
              ratio="21/9"
              className="max-md:aspect-[3/2]"
              eager
              sizes="(min-width: 1280px) 1136px, 90vw"
            />
          </Reveal>
        </Container>
      </Section>

      <Section block="article.body" surface="white">
        <Container>
          <article className="grid grid-cols-12 gap-y-12 md:gap-x-16">
            <aside className="col-span-12 self-start md:sticky md:top-[120px] md:col-span-3">
              {headings.length > 0 && (
                <>
                  <Eyebrow>On this page</Eyebrow>
                  <ul className="mt-4 flex flex-col border-b border-k-line">
                    {headings.map((h) => (
                      <li key={h.key} className="type-small border-t border-k-line py-3">
                        {h.text}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className={`type-eyebrow text-k-ink-3 ${headings.length > 0 ? "mt-8" : ""}`}>Share</div>
              <ShareButtons title={post.title} image={mediaSrc(post.image, 1200) || undefined} />
            </aside>
            <div className="col-span-12 max-w-[68ch] font-body text-lg leading-[1.7] text-pretty text-k-ink-2 md:col-span-8 md:col-start-5">
              {post.body && <ArticleBody body={post.body} tone={tone} />}
            </div>
          </article>
        </Container>
      </Section>

      {post.related?.length > 0 && (
        <Section block="article.related">
          <Container>
            <div className="mb-14 flex flex-col items-start gap-5">
              <h2 className="type-banner">More to make and read</h2>
            </div>
            <ul className="grid grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 md:grid-cols-3">
              {post.related.map((p, i) => (
                <Reveal as="li" key={p._id} delay={i * 90}>
                  <PostCard post={p} />
                </Reveal>
              ))}
            </ul>
          </Container>
        </Section>
      )}
    </>
  );
}
