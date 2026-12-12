export const DEFAULT_R2_PUBLIC_URL = "https://assets.bioquestpathlabs.com";

export function getR2PublicUrl() {
  const configured = process.env.R2_PUBLIC_URL?.trim();
  return (configured || DEFAULT_R2_PUBLIC_URL).replace(/\/$/, "");
}

export function getOptimizedR2ImageUrl(key, options = "width=1600,quality=85,format=auto") {
  const safeKey = String(key || "").replace(/^\/+/, "");
  if (!safeKey) return "";
  return `${getR2PublicUrl()}/cdn-cgi/image/${options}/${safeKey}`;
}

export function getR2ObjectKeyFromUrl(value) {
  try {
    const url = new URL(value);
    if (url.hostname !== new URL(getR2PublicUrl()).hostname) return null;
    const match = url.pathname.match(/^\/cdn-cgi\/image\/[^/]+\/(.+)$/);
    return match ? decodeURIComponent(match[1]) : decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  } catch {
    return null;
  }
}
