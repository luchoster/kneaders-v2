import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article } from "@/components/article/article";
import { SiteShell } from "@/components/layout/site-shell";
import { JsonLd } from "@/components/ui/json-ld";
import { getBlogIndex, getPost, getPostSlugs, getSettings } from "@/lib/sanity/fetch";
import { articleJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPostSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function ArticlePage({ params }: Props) {
  const [post, settings, index] = await Promise.all([getPost((await params).slug), getSettings(), getBlogIndex()]);
  if (!post) notFound();
  return (
    <SiteShell active={index?.navKey}>
      <JsonLd data={articleJsonLd(post, settings)} />
      <Article post={post} indexPath={index?.path} />
    </SiteShell>
  );
}
