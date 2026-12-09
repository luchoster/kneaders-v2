/**
 * WordPress blog snapshot → Sanity `post` documents.
 *
 * The old posts are WPBakery HTML. This flattens each one into the journal's
 * body blocks: paragraphs, headings and lists as Portable Text, plus
 * `ingredientList`, `stepList`, `articleImage` and `videoEmbed` objects.
 *
 * Pure: images are left as `{ _wpImage: url }` placeholders, which import.ts
 * swaps for uploaded asset references (same convention as scripts/wp-menu).
 */
import { parse, type HTMLElement, type Node, NodeType } from "node-html-parser";

export interface WpPost {
  ID: number;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  slug: string;
  featured_img?: string | false;
}

type Span = { _type: "span"; _key: string; text: string; marks: string[] };
type MarkDef = { _type: "link"; _key: string; href: string };
type Block = Record<string, unknown> & { _type: string; _key: string };

const INGREDIENTS = /^(?:[\w’' ]{0,24} )?(ingredients|what you.?ll need)\b/i;
const STEPS = /^(?:[\w’' ]{0,24} )?(directions|instructions|method)\b/i;

const clean = (s: string) =>
  s
    .replace(/[⁠​﻿]/g, "")
    .replace(/ /g, " ")
    .replace(/[ \t\r\f]+/g, " ");
const tidy = (s: string) => clean(s).replace(/\s+/g, " ").trim();
const norm = (s: string) => tidy(s).toLowerCase().replace(/[^a-z0-9]+/g, "");

/** The original upload behind a resized WordPress image URL (…-600x400.jpg → ….jpg). */
const original = (url: string) => url.replace(/-\d+x\d+(\.\w+)$/, "$1");

function decode(s: string): string {
  return parse(`<i>${s}</i>`).text;
}

export function transformPost(wp: WpPost) {
  let n = 0;
  const key = () => `b${(n++).toString(36)}`;
  const title = tidy(decode(wp.title));
  const cover = wp.featured_img ? original(wp.featured_img) : undefined;

  const body: Block[] = [];
  let collector: { kind: "ingredients" | "steps"; block: Block; sawList: boolean } | undefined;
  const close = () => {
    if (!collector) return;
    const list = (collector.block.items ?? collector.block.steps) as string[];
    if (list.length) body.push(collector.block);
    collector = undefined;
  };
  const open = (kind: "ingredients" | "steps", heading: string) => {
    close();
    const titleText = tidy(heading).replace(/:$/, "");
    const block: Block =
      kind === "ingredients"
        ? { _type: "ingredientList", _key: key(), title: titleText, items: [] }
        : { _type: "stepList", _key: key(), title: titleText, steps: [] };
    collector = { kind, block, sawList: false };
  };
  const collect = (text: string) => {
    if (!collector || !text) return;
    ((collector.block.items ?? collector.block.steps) as string[]).push(text);
  };

  /** Inline HTML → spans with strong / em / link marks. Line breaks become "\n". */
  function inline(el: HTMLElement) {
    const spans: Span[] = [];
    const markDefs: MarkDef[] = [];
    const walk = (node: Node, marks: string[]) => {
      if (node.nodeType === NodeType.TEXT_NODE) {
        const text = clean(decode(node.rawText)).replace(/\n+/g, " ");
        if (text) spans.push({ _type: "span", _key: key(), text, marks });
        return;
      }
      if (node.nodeType !== NodeType.ELEMENT_NODE) return;
      const e = node as HTMLElement;
      const tag = e.rawTagName?.toLowerCase();
      if (tag === "br") {
        spans.push({ _type: "span", _key: key(), text: "\n", marks: [] });
        return;
      }
      if (tag === "img" || tag === "iframe" || tag === "script" || tag === "style") return;
      let next = marks;
      if (tag === "strong" || tag === "b") next = [...new Set([...marks, "strong"])];
      if (tag === "em" || tag === "i") next = [...new Set([...marks, "em"])];
      if (tag === "a") {
        const href = e.getAttribute("href");
        if (href && /^(https?:|mailto:|tel:|\/)/.test(href)) {
          const def: MarkDef = { _type: "link", _key: key(), href };
          markDefs.push(def);
          next = [...next, def._key];
        }
      }
      e.childNodes.forEach((c) => walk(c, next));
    };
    el.childNodes.forEach((c) => walk(c, []));

    // Merge neighbours with the same marks, then trim the ends.
    const merged: Span[] = [];
    for (const s of spans) {
      const last = merged[merged.length - 1];
      if (last && last.marks.join() === s.marks.join()) last.text += s.text;
      else merged.push({ ...s });
    }
    merged.forEach((s) => (s.text = s.text.replace(/ {2,}/g, " ").replace(/ ?\n ?/g, "\n")));
    if (merged.length) {
      merged[0].text = merged[0].text.replace(/^\s+/, "");
      merged[merged.length - 1].text = merged[merged.length - 1].text.replace(/\s+$/, "");
    }
    const out = merged.filter((s) => s.text);
    // A paragraph that is italic or bold from end to end was styled that way for looks; drop the mark.
    for (const mark of ["em", "strong"]) {
      if (out.length && out.every((s) => s.marks.includes(mark))) out.forEach((s) => (s.marks = s.marks.filter((m) => m !== mark)));
    }
    const used = new Set(out.flatMap((s) => s.marks));
    return { children: out, markDefs: markDefs.filter((d) => used.has(d._key)), text: out.map((s) => s.text).join("") };
  }

  const textBlock = (el: HTMLElement, style: string, list?: { listItem: "bullet" | "number" }) => {
    const { children, markDefs, text } = inline(el);
    if (!text.trim()) return;
    body.push({ _type: "block", _key: key(), style, markDefs, children, ...(list ? { ...list, level: 1 } : {}) });
  };

  function image(el: HTMLElement) {
    const srcset = el.getAttribute("srcset");
    let src = el.getAttribute("src");
    if (srcset) {
      const best = srcset
        .split(",")
        .map((c) => c.trim().split(/\s+/))
        .sort((a, b) => parseInt(b[1] ?? "0") - parseInt(a[1] ?? "0"))[0];
      if (best?.[0]) src = best[0];
    }
    if (!src || !/^https?:/.test(src)) return;
    const full = original(src);
    if (cover && full === cover) return; // already the article's cover photo
    close();
    body.push({
      _type: "articleImage",
      _key: key(),
      image: { _type: "media", image: { _type: "image", asset: { _wpImage: src } }, alt: tidy(el.getAttribute("alt") ?? "") || title },
    });
  }

  function walk(el: HTMLElement) {
    for (const node of el.childNodes) {
      if (node.nodeType === NodeType.TEXT_NODE) {
        const text = tidy(decode(node.rawText));
        // Loose text outside any paragraph (rare) still belongs to the article.
        if (text.length > 1) body.push({ _type: "block", _key: key(), style: "normal", markDefs: [], children: [{ _type: "span", _key: key(), text, marks: [] }] });
        continue;
      }
      if (node.nodeType !== NodeType.ELEMENT_NODE) continue;
      const e = node as HTMLElement;
      const tag = e.rawTagName?.toLowerCase() ?? "";
      const cls = e.getAttribute("class") ?? "";

      if (/^h[1-6]$/.test(tag)) {
        const text = tidy(e.text);
        if (!text || norm(text) === norm(title)) continue;
        if (text.length < 60 && INGREDIENTS.test(text)) open("ingredients", text);
        else if (text.length < 60 && STEPS.test(text)) open("steps", text);
        else {
          close();
          const before = body.length;
          textBlock(e, tag === "h4" || tag === "h5" || tag === "h6" ? "h3" : "h2");
          // "Tips:" → "Tips": the colon was the old page-builder's way of ending a heading.
          const spans = body.length > before ? (body[before].children as Span[]) : [];
          if (spans.length) spans[spans.length - 1].text = spans[spans.length - 1].text.replace(/\s*:$/, "");
        }
      } else if (tag === "ul" || tag === "ol") {
        const items = e.querySelectorAll("li");
        if (collector) {
          items.forEach((li) => collect(tidy(li.text)));
          collector.sawList = true;
        } else {
          items.forEach((li) => textBlock(li, "normal", { listItem: tag === "ol" ? "number" : "bullet" }));
        }
      } else if (tag === "p") {
        e.querySelectorAll("img").forEach(image);
        const { text } = inline(e);
        const t = text.trim();
        if (!t) continue;
        if (INGREDIENTS.test(t) && t.length < 40) open("ingredients", t);
        else if (STEPS.test(t) && t.length < 40) open("steps", t);
        else if (collector && !collector.sawList && t.split("\n").every((l) => l.length < (collector!.kind === "ingredients" ? 120 : 600))) {
          // Recipes typed as plain lines instead of a list: one line, one entry.
          t.split("\n").map(tidy).forEach(collect);
        } else if (collector?.kind === "ingredients" && t.length < 60 && /:$/.test(t)) {
          open("ingredients", t); // "For the frosting:" starts a second ingredient group
        } else {
          close();
          textBlock(e, "normal");
        }
      } else if (tag === "img") {
        image(e);
      } else if (tag === "iframe") {
        const src = e.getAttribute("src") ?? "";
        const id = src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/)?.[1] ?? src.match(/youtu\.be\/([\w-]{6,})/)?.[1];
        if (id) {
          close();
          body.push({ _type: "videoEmbed", _key: key(), url: `https://www.youtube.com/watch?v=${id}`, title });
        }
      } else if (tag === "a" && /vc_btn3/.test(cls)) {
        // Page-builder buttons: "back to blog" ones are navigation, the rest become a linked line.
        const href = e.getAttribute("href") ?? "";
        if (!/\/blog\/?$/.test(href) && !/back/i.test(e.text)) textBlock(parse(`<p>${e.outerHTML}</p>`).firstChild as HTMLElement, "normal");
      } else if (tag === "blockquote") {
        close();
        textBlock(e, "blockquote");
      } else if (tag !== "script" && tag !== "style") {
        walk(e);
      }
    }
  }
  walk(parse(wp.content));
  close();

  const paragraphs = body.filter((b) => b._type === "block" && b.style === "normal" && !b.listItem);
  const plain = (b: Block) => (b.children as Span[]).map((s) => s.text).join("");
  const firstText = paragraphs.map(plain).find((t) => t.length > 60) ?? "";
  const rawExcerpt = tidy(decode(wp.excerpt || "")) || firstText.replace(/\n/g, " ");
  const excerpt = rawExcerpt.length > 180 ? rawExcerpt.slice(0, 180).replace(/\s+\S*$/, "") + "…" : rawExcerpt;

  const words = body
    .flatMap((b) => (b._type === "block" ? [plain(b)] : ((b.items ?? b.steps ?? []) as string[])))
    .join(" ")
    .split(/\s+/).length;
  const has = (t: string) => body.some((b) => b._type === t);
  const tag = has("ingredientList") || has("stepList") || /recipe/i.test(title) ? "Recipe" : "Story";

  const firstImage = body.find((b) => b._type === "articleImage");
  return {
    _id: `post-${wp.slug}`,
    _type: "post",
    title,
    slug: { _type: "slug", current: wp.slug },
    tag,
    publishedAt: wp.date.slice(0, 10),
    readTime: `${Math.max(1, Math.round(words / 200))} min`,
    ...(excerpt ? { excerpt } : {}),
    ...(cover
      ? { image: { _type: "media", image: { _type: "image", asset: { _wpImage: cover } }, alt: title } }
      : firstImage
        ? { image: firstImage.image }
        : {}),
    // A post with no cover borrows its first photo; don't show that photo twice.
    body: cover || !firstImage ? body : body.filter((b) => b !== firstImage),
  };
}

export type TransformedPost = ReturnType<typeof transformPost>;
