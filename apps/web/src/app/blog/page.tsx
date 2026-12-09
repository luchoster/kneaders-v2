import { notFound, redirect } from "next/navigation";
import { getBlogIndex } from "@/lib/sanity/fetch";

/** `/blog` (the old site's address) leads to whichever page holds the blog archive. */
export default async function BlogIndexRedirect() {
  const index = await getBlogIndex();
  if (!index) notFound();
  redirect(index.path);
}
