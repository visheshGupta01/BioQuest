export const DEFAULT_R2_PUBLIC_URL = "https://assets.bioquestpathlabs.com";

// Runtime bindings are passed by request handlers; process.env is only a local-dev fallback.
export function getR2PublicUrl(runtimeEnv = {}) {
  const configured = runtimeEnv.R2_PUBLIC_URL || process.env.R2_PUBLIC_URL;
  return (String(configured || DEFAULT_R2_PUBLIC_URL).trim()).replace(/\/$/, "");
}

export function getOptimizedR2ImageUrl(
  key,
  options = "width=1600,quality=85,format=auto",
  runtimeEnv = {}
) {
  const safeKey = String(key || "").replace(/^\/+/, "");
  if (!safeKey) return "";
  return `${getR2PublicUrl(runtimeEnv)}/cdn-cgi/image/${options}/${safeKey}`;
}

export function getR2ObjectKeyFromUrl(value, runtimeEnv = {}) {
  try {
    const url = new URL(value);
    if (url.hostname !== new URL(getR2PublicUrl(runtimeEnv)).hostname) return null;
    const match = url.pathname.match(/^\/cdn-cgi\/image\/[^/]+\/(.+)$/);
    return match ? decodeURIComponent(match[1]) : decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  } catch {
    return null;
  }
}
