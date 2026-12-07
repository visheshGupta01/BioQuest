export default function robots() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: siteUrl ? siteUrl.replace(/\/+$/, "") + "/sitemap.xml" : undefined,
  };
}
