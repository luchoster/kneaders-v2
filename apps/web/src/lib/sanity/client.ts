import { createClient } from "@sanity/client";
import { apiVersion, dataset, projectId } from "./env";

export const client = createClient({
  projectId: projectId || "not-configured",
  dataset,
  apiVersion,
  // The live API, not Sanity's CDN: responses are cached by Next and refreshed the moment content is
  // published, and the CDN can lag a publish by a minute, which would get cached as the "new" version.
  useCdn: false,
  token: process.env.SANITY_API_READ_TOKEN || undefined,
  perspective: "published",
});
