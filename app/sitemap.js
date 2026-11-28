import { SITE } from "./site";

export const dynamic = "force-static";

export default function sitemap() {
  return [{ url: `${SITE}/`, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
