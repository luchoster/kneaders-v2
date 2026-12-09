import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook";
import { revalidateTag } from "next/cache";
import { SANITY_TAG } from "@/lib/sanity/fetch";

/**
 * Sanity calls this when content is published (a webhook on the project,
 * signed with SANITY_REVALIDATE_SECRET). It marks every cached Sanity response
 * as expired, so the next visit to any page rebuilds it with the new content.
 *
 * That is what lets pages stay cached for as long as nothing changes: traffic
 * is served from the cache, and an edit still shows up within seconds.
 */
export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return Response.json({ error: "Revalidation is not configured." }, { status: 503 });

  const body = await request.text();
  const signature = request.headers.get(SIGNATURE_HEADER_NAME) ?? "";
  if (!(await isValidSignature(body, signature, secret))) {
    return Response.json({ error: "Invalid signature." }, { status: 401 });
  }

  // `expire: 0`: don't serve the old version once more while rebuilding; the editor's next reload is fresh.
  revalidateTag(SANITY_TAG, { expire: 0 });
  return Response.json({ revalidated: true, at: new Date().toISOString() });
}
