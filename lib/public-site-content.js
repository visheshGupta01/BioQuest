import { withPostgres } from "./postgres";
import { readStructuredSiteContent } from "./site-content-db";

const CACHE_KEY = "https://bioquestpathlabs.com/__bioquest-cache/public-site-content-v1";
const CACHE_TTL_SECONDS = 60;

function getEdgeCache() {
  return typeof caches !== "undefined" && caches.default ? caches.default : null;
}

export async function invalidatePublicSiteContentCache() {
  const cache = getEdgeCache();
  if (!cache) return;
  try {
    await cache.delete(CACHE_KEY);
  } catch (error) {
    console.warn("Public content cache invalidation failed:", error);
  }
}

export async function getPublicSiteContent() {
  const cache = getEdgeCache();
  const cacheRequest = new Request(CACHE_KEY, { method: "GET" });

  if (cache) {
    try {
      const cached = await cache.match(cacheRequest);
      if (cached) return await cached.json();
    } catch (error) {
      console.warn("Public content cache read failed:", error);
    }
  }

  const content = await withPostgres(({ db }) => readStructuredSiteContent(db));
  const result = { success: true, configured: Object.values(content).some((value) =>
    Array.isArray(value) ? value.length > 0 :
      value && typeof value === "object" ? Object.keys(value).length > 0 : false
  ), content, storage: "postgres-relational" };

  if (cache) {
    try {
      await cache.put(cacheRequest, new Response(JSON.stringify(result), {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": `public, max-age=${CACHE_TTL_SECONDS}`,
        },
      }));
    } catch (error) {
      console.warn("Public content cache write failed:", error);
    }
  }

  return result;
}
