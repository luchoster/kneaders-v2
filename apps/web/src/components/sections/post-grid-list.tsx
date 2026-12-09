"use client";

import { useState } from "react";
import { ToggleButton, ToggleButtonGroup } from "react-aria-components";
import type { PostCard as PostCardData } from "@kneaders/content";
import { Button } from "../ui/button";
import { PostCard } from "./post-card";

const PAGE = 12;

/**
 * The blog archive: filter by kind of post, then twelve cards at a time.
 * Posts beyond the first twelve are added on "Show more", so the page stays
 * light without splitting the archive across URLs.
 */
export function PostGridList({ posts }: { posts: PostCardData[] }) {
  const tags = [...new Set(posts.map((p) => p.tag).filter(Boolean))];
  const [tag, setTag] = useState("all");
  const [shown, setShown] = useState(PAGE);
  const list = tag === "all" ? posts : posts.filter((p) => p.tag === tag);
  const visible = list.slice(0, shown);

  return (
    <>
      {tags.length > 1 && (
        <ToggleButtonGroup
          aria-label="Filter posts"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[tag]}
          onSelectionChange={(keys) => {
            setTag(String([...keys][0] ?? "all"));
            setShown(PAGE);
          }}
          className="mb-12 flex flex-wrap justify-center gap-2.5"
        >
          {["all", ...tags].map((t) => (
            <ToggleButton
              key={t}
              id={t}
              className="cursor-pointer rounded-full border border-k-line-strong px-5 py-2 font-display text-xs font-bold tracking-[0.14em] text-k-ink uppercase transition-colors duration-200 hover:border-k-ink data-[selected]:border-k-ink data-[selected]:bg-k-ink data-[selected]:text-k-bg"
            >
              {t === "all" ? "All" : t === "Recipe" ? "Recipes" : t === "Story" ? "Stories" : t}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
      <ul className="grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <li key={p._id}>
            <PostCard post={p} excerpt />
          </li>
        ))}
      </ul>
      <p role="status" className="type-meta mt-12 text-center">
        Showing {visible.length} of {list.length}
      </p>
      {list.length > shown && (
        <div className="mt-5 flex justify-center">
          <Button variant="quiet" onClick={() => setShown((n) => n + PAGE)}>
            Show more
          </Button>
        </div>
      )}
    </>
  );
}
