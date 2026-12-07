const routes = ["/", "/about", "/services", "/health-packages", "/contact"];

export default function sitemap() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configuredUrl) return [];

  const baseUrl = configuredUrl.replace(/\/+$/, "");
  const lastModified = new Date();

  return routes.map((route) => ({
    url: baseUrl + route,
    lastModified,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : 0.7,
  }));
}
