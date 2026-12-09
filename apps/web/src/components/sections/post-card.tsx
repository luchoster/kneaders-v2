import { journalTagTone, type PostCard as PostCardData } from "@kneaders/content";
import { toneInk } from "@/lib/tone";
import { Photo } from "../ui/photo";
import { SmartLink } from "../ui/smart-link";

/** Blog card: 4:3 photo, the post's kind in its colour, then the title (the link, stretched over the card). */
export function PostCard({ post, excerpt = false }: { post: PostCardData; excerpt?: boolean }) {
  return (
    <article className="group/card relative flex flex-col gap-3.5">
      {/* The title below names the post, so the photo is decorative. */}
      <Photo media={post.image} alt="" ratio="4/3" />
      <span className="type-caps mt-1 text-[12px]!" style={{ color: toneInk(journalTagTone(post.tag)) }}>
        {post.tag}
        {post.readTime && <span className="font-body font-normal tracking-normal text-k-ink-3 normal-case">{`  ·  ${post.readTime}`}</span>}
      </span>
      <h3 className="type-h3">
        <SmartLink
          href={`/blog/${post.slug}`}
          className="transition-colors duration-200 after:absolute after:inset-0 after:content-[''] group-hover/card:text-k-accent"
        >
          {post.title}
        </SmartLink>
      </h3>
      {excerpt && post.excerpt && <p className="type-small line-clamp-2">{post.excerpt}</p>}
    </article>
  );
}
