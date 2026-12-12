import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

/**
 * Makes Cloudflare bindings available while running `next dev`.
 * Hyperdrive is configured as a remote binding in wrangler.jsonc, so local
 * requests can reach the configured Neon database.
 */
initOpenNextCloudflareForDev();

/** @type {import('next').NextConfig} */
const nextConfig = {};

export default nextConfig;
