import type { Keyed, PostGridSection } from "@kneaders/content";
import { Container } from "../ui/container";
import { Intro } from "../ui/intro";
import { Section, type Surface } from "../ui/section";
import { PostGridList } from "./post-grid-list";

export { PostCard } from "./post-card";

/** Blog archive: every post as a photo card, filterable by kind. */
export function PostGrid({ heading, offset = 0, posts = [], surface }: Keyed<PostGridSection> & { surface?: Surface }) {
  const list = posts.slice(offset);
  return (
    <Section block="postGrid" surface={surface}>
      <Container>
        {heading && <Intro title={heading} className="mb-10" />}
        {list.length === 0 ? <p className="type-lede text-center">More stories coming soon.</p> : <PostGridList posts={list} />}
      </Container>
    </Section>
  );
}
