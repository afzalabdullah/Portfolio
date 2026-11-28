// Public address of the site, used for canonical links, the sitemap and social previews.
// Set NEXT_PUBLIC_SITE_URL when deploying to a custom domain.
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://abdullahportfolio.vercel.app").replace(/\/$/, "");
